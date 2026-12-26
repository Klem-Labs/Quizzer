import "server-only";
import { inflateRawSync } from "node:zlib";
import { MAX_RESUME_CHARS } from "./schemas";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

function decodeXmlEntities(xml: string): string {
  return xml
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

/**
 * Zero-dependency DOCX reader: walks ZIP local file headers to inflate
 * `word/document.xml` and strips XML markup cleanly.
 */
function extractDocxText(buffer: Buffer): string {
  let offset = 0;
  while (offset + 30 <= buffer.length) {
    const sig = buffer.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const compression = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const fileNameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const nameEnd = nameStart + fileNameLen;
    if (nameEnd > buffer.length) break;
    const entryName = buffer.toString("utf8", nameStart, nameEnd);
    const dataStart = nameEnd + extraLen;
    const dataEnd = dataStart + compressedSize;
    if (compressedSize > 0 && dataEnd <= buffer.length && entryName === "word/document.xml") {
      const raw = buffer.subarray(dataStart, dataEnd);
      const xml =
        compression === 0
          ? raw.toString("utf8")
          : compression === 8
            ? inflateRawSync(raw, { maxOutputLength: 2 * 1024 * 1024 }).toString("utf8")
            : "";
      if (!xml) return "";
      return decodeXmlEntities(
        xml
          .replace(/<\/w:p>/g, "\n")
          .replace(/<w:tab\/>/g, " ")
          .replace(/<[^>]+>/g, ""),
      )
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }
    if (compressedSize === 0) break;
    offset = dataEnd;
  }
  return "";
}

/**
 * Lightweight PDF text extraction for uncompressed or FlateDecode content streams.
 * Scanned/image PDFs return an empty string so the API asks the user to paste text.
 */
function extractPdfText(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const chunks: string[] = [];

  // Pull FlateDecode streams first
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let totalDecoded = 0;
  while ((match = streamRegex.exec(raw)) !== null && totalDecoded < 1_000_000) {
    const start = match.index + match[0].indexOf(match[1]);
    const end = start + match[1].length;
    const slice = buffer.subarray(start, end);
    let content = match[1];
    try {
      const inflated = inflateRawSync(slice.subarray(2), { maxOutputLength: 512_000 });
      content = inflated.toString("latin1");
    } catch {
      // Not zlib-deflated with 2-byte header; keep raw stream
    }
    totalDecoded += content.length;
    const textMatches = content.match(/\((?:\\.|[^\\()])+\)\s*Tj/g);
    if (textMatches) {
      for (const tm of textMatches) {
        const inner = tm.slice(1, tm.lastIndexOf(")"));
        chunks.push(inner.replace(/\\([nrt\\()])/g, (_, c) => (c === "n" ? "\n" : c === "r" ? " " : c === "t" ? " " : c)));
      }
    }
  }

  const joined = chunks
    .join(" ")
    .replace(/[^\x20-\x7E\n]/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return joined.length >= 20 ? joined : "";
}

export async function extractResumeFileText(file: File): Promise<{
  text: string;
  warning?: string;
}> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Resume file must be 4 MB or smaller.");
  }
  const name = file.name.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  let text = "";
  if (name.endsWith(".txt") || name.endsWith(".md") || file.type.startsWith("text/")) {
    text = buffer.toString("utf8").trim();
  } else if (name.endsWith(".docx")) {
    text = extractDocxText(buffer);
  } else if (name.endsWith(".pdf")) {
    text = extractPdfText(buffer);
  } else {
    throw new Error("Unsupported resume format. Upload a .pdf, .docx, .txt, or .md file.");
  }

  if (!text) {
    return {
      text: "",
      warning:
        "Could not extract readable text from this file (it may be scanned or compressed). Paste your resume text instead for best results.",
    };
  }

  return { text: text.slice(0, MAX_RESUME_CHARS) };
}
