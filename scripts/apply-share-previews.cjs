const fs = require("node:fs");
const path = require("node:path");
const marker = "// SATOSHI_PAGE_SHARE_V1";
module.exports = function applySharePreviews(project, backupFile = () => {}) {
  const app = path.join(project, "src/app"); let changed = 0;
  function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) { visit(file); continue; }
      if (entry.name !== "page.tsx") continue;
      let source = fs.readFileSync(file, "utf8");
      if (source.includes(marker)) continue;
      const routeParts = path.relative(app, path.dirname(file)).split(path.sep).filter(part => part && !part.startsWith("(") && !part.startsWith("@"));
      const route = "/" + routeParts.join("/");
      const dynamic = /(^|\n)export\s+(?:async\s+)?function\s+generateMetadata\b/.test(source);
      const constant = /(^|\n)export\s+const\s+metadata\b/.test(source);
      if (!dynamic && !constant && /\b(?:permanentRedirect|redirect)\(/.test(source)) continue;
      const importPath = path.relative(path.dirname(file), path.join(project, "src/lib/page-share-metadata")).split(path.sep).join("/");
      const prefix = `${marker}\nimport { pageShareMetadata } from ${JSON.stringify(importPath.startsWith(".") ? importPath : "./" + importPath)};\n`;
      if (dynamic) {
        source = source.replace(/(^|\n)export\s+(async\s+)?function\s+generateMetadata\b/, (_, lead, asyncWord = "") => `${lead}${asyncWord}function satoshiBaseMetadata`);
        source += `\nexport async function generateMetadata(context: Parameters<typeof satoshiBaseMetadata>[0] & { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {\n  const original = await satoshiBaseMetadata(context);\n  const params = await context.params;\n  let route = ${JSON.stringify(route)};\n  for (const [key, value] of Object.entries(params)) { route = route.replace(\"[\" + key + \"]\", encodeURIComponent(String(value))); }\n  if (route.endsWith(\"/read\") && context.searchParams) { const query = await context.searchParams; if (typeof query.page === \"string\") route += \"?page=\" + encodeURIComponent(query.page); }\n  return { ...original, ...pageShareMetadata(route, original) };\n}\n`;
      } else if (route.endsWith("/read") && constant) {
        source = source.replace(/(^|\n)export\s+const\s+metadata\b/, "$1const satoshiBaseMetadata");
        source += `\nexport async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {\n  const query = await searchParams;\n  const route = ${JSON.stringify(route)} + (typeof query.page === \"string\" ? \"?page=\" + encodeURIComponent(query.page) : \"\");\n  return { ...satoshiBaseMetadata, ...pageShareMetadata(route, satoshiBaseMetadata) };\n}\n`;
      } else if (constant) {
        source += `\nObject.assign(metadata, pageShareMetadata(${JSON.stringify(route)}, metadata));\n`;
      } else {
        source += `\nexport const metadata = pageShareMetadata(${JSON.stringify(route)});\n`;
      }
      const directive = source.match(/^\s*["']use (?:client|server)["'];?\s*/);
      if (directive) throw new Error(`${file}: this page is a client module. Add metadata through its server layout instead.`);
      backupFile(file); fs.writeFileSync(file, prefix + source); changed++;
    }
  }
  visit(app); return changed;
};
if (require.main === module) console.log("Updated page metadata:", module.exports(process.cwd()));
