import path from "node:path";

export interface ExtractedNoteMetadata {
  title: string;
  status: "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";
  keyFacts: string[];
  commonlyConfused: string[];
  prerequisitePaths: string[];
}

function extractSection(markdown: string, heading: string): string {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startRegex = new RegExp(`^##\\s+${escaped}\\s*$`, "m");
  const startMatch = startRegex.exec(markdown);
  if (!startMatch) return "";

  const contentStart = startMatch.index + startMatch[0].length;
  const rest = markdown.slice(contentStart);
  const nextHeadingMatch = /^##\s+/m.exec(rest);
  const body = nextHeadingMatch ? rest.slice(0, nextHeadingMatch.index) : rest;
  return body.trim();
}

function extractBullets(sectionText: string): string[] {
  if (!sectionText) return [];
  const lines = sectionText.split(/\r?\n/);
  const bullets: string[] = [];
  let current = "";

  for (const rawLine of lines) {
    const bulletMatch = rawLine.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (current) bullets.push(current.trim());
      current = bulletMatch[1].trim();
    } else if (/^\s+/.test(rawLine) && current && rawLine.trim().length > 0) {
      current += ` ${rawLine.trim()}`;
    } else if (rawLine.trim().length === 0) {
      if (current) {
        bullets.push(current.trim());
        current = "";
      }
    }
  }
  if (current) bullets.push(current.trim());
  return bullets;
}

function mapStatus(rawStatus: string | undefined): ExtractedNoteMetadata["status"] {
  switch ((rawStatus ?? "").trim().toLowerCase()) {
    case "published":
      return "PUBLISHED";
    case "in_review":
      return "IN_REVIEW";
    case "archived":
      return "ARCHIVED";
    default:
      return "DRAFT";
  }
}

export function extractNoteMetadata(
  markdown: string,
  repoRelativePath: string,
): ExtractedNoteMetadata {
  let title = "";
  let rawStatus: string | undefined;

  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (fmMatch) {
    const fm = fmMatch[1];
    const titleMatch = fm.match(/^title:\s*(.+)$/m);
    const statusMatch = fm.match(/^status:\s*(.+)$/m);
    if (titleMatch) title = titleMatch[1].trim().replace(/^["']|["']$/g, "");
    if (statusMatch) rawStatus = statusMatch[1].trim().replace(/^["']|["']$/g, "");
  }

  if (!title) {
    const h1Match = markdown.match(/^#\s+(.+)$/m);
    title = h1Match ? h1Match[1].trim() : path.posix.basename(repoRelativePath, ".md");
  }

  const keyFacts = extractBullets(extractSection(markdown, "Key facts"));
  const commonlyConfused = extractBullets(extractSection(markdown, "Commonly confused"));
  const prereqSection = extractSection(markdown, "Prerequisites");

  const noteDir = path.posix.dirname(repoRelativePath.replace(/\\/g, "/"));
  const prerequisitePaths: string[] = [];
  const linkRegex = /\[[^\]]+\]\(([^)#]+\.md)(?:#[^)]*)?\)/g;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRegex.exec(prereqSection)) !== null) {
    const target = linkMatch[1].trim();
    const resolved = path.posix.normalize(path.posix.join(noteDir, target));
    if (!prerequisitePaths.includes(resolved)) {
      prerequisitePaths.push(resolved);
    }
  }

  return {
    title,
    status: mapStatus(rawStatus),
    keyFacts,
    commonlyConfused,
    prerequisitePaths,
  };
}
