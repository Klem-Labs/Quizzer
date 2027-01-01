import React from "react";
import Link from "next/link";
import katex from "katex";
import type { SubjectSlug } from "@/lib/types";

interface MarkdownRendererProps {
  markdown: string;
  subject?: SubjectSlug;
  topic?: string;
  compact?: boolean;
  hideH1?: boolean;
  /** Render internal links as plain <a> tags (avoids next/link client-manifest issues in Server Actions). */
  plainLinks?: boolean;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const MAX_LATEX_CACHE = 2000;
const latexCache = new Map<string, string>();

function renderLatex(expr: string, displayMode: boolean): string {
  const trimmed = expr.trim();
  const key = `${displayMode ? "D" : "I"}:${trimmed}`;
  const hit = latexCache.get(key);
  if (hit !== undefined) return hit;
  try {
    const html = katex.renderToString(trimmed, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
    if (latexCache.size >= MAX_LATEX_CACHE) {
      const oldest = latexCache.keys().next().value;
      if (oldest) latexCache.delete(oldest);
    }
    latexCache.set(key, html);
    return html;
  } catch {
    return expr;
  }
}

function resolveRelativeLink(
  rawHref: string,
  subject?: SubjectSlug,
  topic?: string,
): string {
  if (/^https?:\/\//i.test(rawHref) || rawHref.startsWith("/")) return rawHref;
  if (!subject || !topic) return rawHref;

  const [pathPart, hashPart] = rawHref.split("#");
  if (!pathPart.endsWith(".md")) return rawHref;

  const parts = ["notes", subject, topic];
  for (const seg of pathPart.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  const clean = parts.join("/").replace(/\.md$/, "");
  return `/${clean}${hashPart ? `#${hashPart}` : ""}`;
}

function resolveAssetSrc(
  rawSrc: string,
  subject?: SubjectSlug,
  topic?: string,
): string {
  if (/^https?:\/\//i.test(rawSrc) || rawSrc.startsWith("/")) return rawSrc;
  if (!subject || !topic) return rawSrc;
  const cleaned = rawSrc.replace(/^\.\//, "");
  // e.g. assets/foo.svg -> /content-assets/os/virtual-memory/foo.svg
  const m = cleaned.match(/^assets\/(.+)$/);
  if (m) return `/content-assets/${subject}/${topic}/${m[1]}`;
  return `/content-assets/${subject}/${topic}/${cleaned}`;
}

function cleanEditorialPrefixes(text: string): string {
  return text
    .replace(/^\*\*\[(?:Added|Corrected)\]\*\*\s*/i, "")
    .replace(/^\[(?:Added|Corrected)\]\s*/i, "")
    .replace(/\s*\*\*\[(?:Added|Corrected)\]\*\*\s*/gi, " ");
}

function renderInline(
  rawText: string,
  keyPrefix: string,
  subject?: SubjectSlug,
  topic?: string,
  plainLinks = false,
): React.ReactNode[] {
  const text = cleanEditorialPrefixes(rawText);
  const nodes: React.ReactNode[] = [];
  // Order: inline math $...$, code `...`, link [t](u), bold **...**, italic *...*
  const tokenRegex =
    /(\$(?!\s)([^$\n]+?)(?<!\s)\$|`([^`\n]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      const html = renderLatex(match[2], false);
      nodes.push(
        <span
          key={`${keyPrefix}-m-${idx++}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      );
    } else if (match[3] !== undefined) {
      nodes.push(<code key={`${keyPrefix}-c-${idx++}`}>{match[3]}</code>);
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const href = resolveRelativeLink(match[5], subject, topic);
      if (href.startsWith("/") && !plainLinks) {
        nodes.push(
          <Link key={`${keyPrefix}-a-${idx++}`} href={href}>
            {match[4]}
          </Link>,
        );
      } else {
        nodes.push(
          <a
            key={`${keyPrefix}-a-${idx++}`}
            href={href}
            target="_blank"
            rel="noreferrer"
          >
            {match[4]}
          </a>,
        );
      }
    } else if (match[6] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`}>
          {renderInline(match[6], `${keyPrefix}-b-${idx}`, subject, topic, plainLinks)}
        </strong>,
      );
    } else if (match[7] !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx++}`}>{match[7]}</em>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export function InlineMarkdown({
  text,
  subject,
  topic,
  plainLinks = false,
}: {
  text: string;
  subject?: SubjectSlug;
  topic?: string;
  plainLinks?: boolean;
}) {
  return <>{renderInline(text, "inl", subject, topic, plainLinks)}</>;
}

export function MarkdownRenderer({
  markdown,
  subject,
  topic,
  compact = false,
  hideH1 = false,
  plainLinks = false,
}: MarkdownRendererProps) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  const seenHeadingIds = new Map<string, number>();

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <pre key={`code-${blockKey++}`}>
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Display math block $$...$$
    if (trimmed.startsWith("$$")) {
      let expr = "";
      if (trimmed.endsWith("$$") && trimmed.length > 4) {
        expr = trimmed.slice(2, -2);
        i++;
      } else {
        expr = trimmed.slice(2);
        i++;
        while (i < lines.length && !lines[i].trim().endsWith("$$")) {
          expr += `\n${lines[i]}`;
          i++;
        }
        if (i < lines.length) {
          expr += `\n${lines[i].trim().replace(/\$\$$/, "")}`;
          i++;
        }
      }
      blocks.push(
        <div
          key={`math-${blockKey++}`}
          className="math-display"
          dangerouslySetInnerHTML={{ __html: renderLatex(expr, true) }}
        />,
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (level === 1 && hideH1) {
        i++;
        continue;
      }
      let id = slugify(text);
      const count = seenHeadingIds.get(id) ?? 0;
      seenHeadingIds.set(id, count + 1);
      if (count > 0) id = `${id}-${count}`;

      if (level === 1) {
        blocks.push(
          <h1 key={`h-${blockKey++}`} id={id}>
            {renderInline(text, `h-${blockKey}`, subject, topic, plainLinks)}
          </h1>,
        );
      } else if (level === 2) {
        blocks.push(
          <h2 key={`h-${blockKey++}`} id={id}>
            {renderInline(text, `h-${blockKey}`, subject, topic, plainLinks)}
          </h2>,
        );
      } else if (level === 3) {
        blocks.push(
          <h3 key={`h-${blockKey++}`} id={id}>
            {renderInline(text, `h-${blockKey}`, subject, topic, plainLinks)}
          </h3>,
        );
      } else {
        blocks.push(
          <h4 key={`h-${blockKey++}`} id={id} style={{ fontWeight: 600, margin: "18px 0 6px" }}>
            {renderInline(text, `h-${blockKey}`, subject, topic, plainLinks)}
          </h4>,
        );
      }
      i++;
      continue;
    }

    // Standalone image figure
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1];
      const src = resolveAssetSrc(imgMatch[2], subject, topic);
      blocks.push(
        <figure key={`fig-${blockKey++}`} className="reader-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" />
          {alt ? <figcaption>{alt}</figcaption> : null}
        </figure>,
      );
      i++;
      continue;
    }

    // GFM Table
    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      /^\|?[\s:|-]+\|/.test(lines[i + 1].trim()) &&
      lines[i + 1].includes("---")
    ) {
      const headers = splitTableRow(trimmed);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={`tbl-${blockKey++}`} className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                {headers.map((h, ci) => (
                  <th key={ci}>
                    {renderInline(h, `th-${blockKey}-${ci}`, subject, topic, plainLinks)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {headers.map((_, ci) => (
                    <td key={ci}>
                      {renderInline(
                        row[ci] ?? "",
                        `td-${blockKey}-${ri}-${ci}`,
                        subject,
                        topic,
                        plainLinks,
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const qJoined = quoteLines.join("\n").trim();
      // Skip bare editorial tag-only lines
      if (!cleanEditorialPrefixes(qJoined)) continue;
      blocks.push(
        <blockquote key={`bq-${blockKey++}`}>
          <MarkdownRenderer
            markdown={qJoined}
            subject={subject}
            topic={topic}
            compact
            plainLinks={plainLinks}
          />
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
        while (
          i < lines.length &&
          /^\s{2,}\S/.test(lines[i]) &&
          !/^\s*[-*]\s+/.test(lines[i])
        ) {
          items[items.length - 1] += ` ${lines[i].trim()}`;
          i++;
        }
      }
      blocks.push(
        <ul key={`ul-${blockKey++}`}>
          {items.map((item, li) => (
            <li key={li}>
              {renderInline(item, `ul-${blockKey}-${li}`, subject, topic, plainLinks)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${blockKey++}`}>
          {items.map((item, li) => (
            <li key={li}>
              {renderInline(item, `ol-${blockKey}-${li}`, subject, topic, plainLinks)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("$$") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().startsWith("![") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    const para = paraLines.join(" ");
    const cleaned = cleanEditorialPrefixes(para);
    if (!cleaned) continue;
    blocks.push(
      <p key={`p-${blockKey++}`}>
        {renderInline(para, `p-${blockKey}`, subject, topic, plainLinks)}
      </p>,
    );
  }

  return (
    <div className={compact ? "quiz-prose" : "reader-prose"}>{blocks}</div>
  );
}
