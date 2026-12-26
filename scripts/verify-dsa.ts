/**
 * Checks content/dsa/problems.json against LeetCode.
 *
 *   npm run dsa:verify            report differences
 *   npm run dsa:verify -- --write update number, title and difficulty
 *
 * Fails on problems that do not exist or need a premium account.
 */
import fs from "node:fs";
import path from "node:path";
import { DsaFileSchema, type DsaFile } from "./lib/content-schema";

const FILE = path.join(process.cwd(), "content", "dsa", "problems.json");
const CONCURRENCY = 5;
const QUERY =
  "query q($slug: String!) { question(titleSlug: $slug) { questionFrontendId title difficulty isPaidOnly likes } }";

interface LeetcodeQuestion {
  questionFrontendId: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  isPaidOnly: boolean;
  likes: number;
}

async function lookUp(slug: string, attempt = 1): Promise<LeetcodeQuestion | null> {
  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "content-type": "application/json", referer: "https://leetcode.com" },
      body: JSON.stringify({ query: QUERY, variables: { slug } }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = (await response.json()) as { data: { question: LeetcodeQuestion | null } };
    return body.data.question;
  } catch (error) {
    if (attempt === 3) throw new Error(`${slug}: ${(error as Error).message}`);
    await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    return lookUp(slug, attempt + 1);
  }
}

async function main() {
  const write = process.argv.includes("--write");
  const raw = JSON.parse(fs.readFileSync(FILE, "utf8")) as DsaFile;
  const problems = write ? raw.problems : DsaFileSchema.parse(raw).problems;
  const errors: string[] = [];
  const queue = [...problems];

  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let p = queue.shift(); p; p = queue.shift()) {
        const live = await lookUp(p.slug);
        if (!live) errors.push(`${p.slug}: does not exist`);
        else if (live.isPaidOnly) errors.push(`${p.slug}: needs a premium account`);
        else {
          const facts = {
            number: Number(live.questionFrontendId),
            title: live.title,
            difficulty: live.difficulty,
          };
          if (write) Object.assign(p, facts);
          else {
            for (const [key, value] of Object.entries(facts)) {
              const stored = p[key as keyof typeof facts];
              if (stored !== value) errors.push(`${p.slug}: ${key} is "${value}", not "${stored}"`);
            }
          }
          if (process.argv.includes("--likes")) console.log(live.likes, p.slug);
        }
      }
    }),
  );

  if (errors.length > 0) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
    return;
  }
  if (write) fs.writeFileSync(FILE, `${JSON.stringify(DsaFileSchema.parse(raw), null, 2)}\n`);
  console.log(`dsa:verify OK: ${problems.length} problems exist, are free and match LeetCode.`);
}

void main();
