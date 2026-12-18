import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";

// Reads resume/resume.md at build time. marked is pinned to v4, the version
// md-to-pdf uses, so this page renders the same HTML as resume.pdf.
export function loadResume() {
  const raw = readFileSync(join(process.cwd(), "resume", "resume.md"), "utf8");
  const frontMatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const body = frontMatter ? raw.slice(frontMatter[0].length) : raw;
  const title = frontMatter?.[1].match(/^title:\s*(.+)$/m)?.[1].trim() ?? "Resume";
  const pdfName = `${title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`;

  return { title, pdfName, html: marked.parse(body) };
}
