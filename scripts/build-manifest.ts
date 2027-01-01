import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

// Force live filesystem parsing so regenerating always overwrites stale manifests.
process.env.QUIZZER_BUILD_MANIFEST = "1";

async function main() {
  const { getRevisionCards, getSubjects } = await import("../src/lib/content");
  const t0 = performance.now();
  const subjects = getSubjects();
  const revisionCards = getRevisionCards();
  const totalNotes = subjects.reduce((sum, s) => sum + s.totalNotes, 0);
  const totalQuestions = subjects.reduce((sum, s) => sum + s.totalQuestions, 0);

  const outPath = path.join(process.cwd(), "src", "generated", "content-manifest.json");
  mkdirSync(path.dirname(outPath), { recursive: true });
  const payload = JSON.stringify({
    schemaVersion: 1,
    subjects,
    revisionCards,
  });
  writeFileSync(outPath, payload, "utf8");
  const kb = (Buffer.byteLength(payload, "utf8") / 1024).toFixed(1);
  const ms = (performance.now() - t0).toFixed(0);
  console.log(
    `content:manifest complete — ${subjects.length} subjects, ${totalNotes} notes, ${totalQuestions} quiz Qs, ${revisionCards.length} cards (${kb} KB) in ${ms}ms.`,
  );
}

main().catch((err) => {
  console.error("content:manifest failed:", err);
  process.exit(1);
});
