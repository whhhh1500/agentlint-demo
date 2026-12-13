// Split the MVP spec Markdown into searchable sections for the spec_expert agent.
// Usage: node scripts/build_spec_index.mjs [path/to/worldwide_agentic_web_mvp_spec.md]
// Writes spec/spec-sections.json. The spec text is from cognizant-ai-labs/agentic-web
// (Apache License 2.0).
import { readFile, writeFile } from "node:fs/promises";

const source = process.argv[2] || new URL("../../docs/worldwide_agentic_web_mvp_spec.md", import.meta.url);
const text = await readFile(source, "utf8");
const sections = [];
let current = null;
for (const line of text.split("\n")) {
  const heading = /^(#{2,3})\s+(.*)$/.exec(line);
  if (heading) {
    current = { id: "", heading: heading[2].trim(), text: "" };
    const num = /^(\d+(?:\.\d+)?)/.exec(current.heading);
    current.id = num ? num[1] : current.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    sections.push(current);
  } else if (current && !/^<!--/.test(line)) {
    current.text += `${line}\n`;
  }
}
for (const s of sections) {
  s.text = s.text.replace(/\n{3,}/g, "\n\n").trim();
}
const out = {
  title: "Minimum Viable Specification for a Worldwide Agentic Web",
  profile: "MVP Profile 0.2 | 6 November 2026 | Cognizant AI Lab",
  source: "https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md",
  license: "Apache-2.0",
  sections,
};
await writeFile(new URL("../spec/spec-sections.json", import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
console.log(`Wrote ${sections.length} sections.`);
