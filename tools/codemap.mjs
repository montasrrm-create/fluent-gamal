// آخر تحديث: 2026-12-11
// docs/CODEMAP.md: every folder under src/ with the first line of its README and its files. Run: npm run codemap
import { readdirSync, readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const src = join(root, "src");
const rows = [];

function walk(dir) {
  const entries = readdirSync(dir).sort();
  const files = entries.filter(f => statSync(join(dir, f)).isFile() && !f.endsWith(".gen.ts"));
  const readme = join(dir, "README.md");
  const title = existsSync(readme)
    ? (readFileSync(readme, "utf8").split("\n").find(l => l.startsWith("# ")) ?? "").slice(2).trim()
    : "(مفيش README)";
  rows.push(`| \`${relative(root, dir).replaceAll("\\", "/")}/\` | ${title} | ${files.map(f => `\`${f}\``).join("، ")} |`);
  for (const e of entries) if (statSync(join(dir, e)).isDirectory()) walk(join(dir, e));
}
walk(src);

writeFileSync(join(root, "docs", "CODEMAP.md"),
  `آخر تحديث: ${new Date().toISOString().slice(0, 10)} (متولّد من tools/codemap.mjs، ماتعدّلوش بإيدك)\n\n# خريطة الكود\n\n` +
  `| الفولدر | مسؤول عن | الملفات |\n|---|---|---|\n${rows.join("\n")}\n`);
console.log(`docs/CODEMAP.md: ${rows.length} folders`);
