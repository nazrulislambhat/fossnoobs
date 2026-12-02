#!/usr/bin/env node
// Prints the post front matter fields for a lab result: node scripts/lab-frontmatter.mjs <test-slug>
import fs from "node:fs";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/lab-frontmatter.mjs <test-slug>");
  process.exit(2);
}
const summary = JSON.parse(fs.readFileSync(`lab/results/${slug}/summary.json`, "utf8"));
const names = { fedora: "Fedora", ubuntu: "Ubuntu", debian: "Debian", arch: "Arch" };
const order = ["fedora", "ubuntu", "debian", "arch"];
const rows = summary.distros.sort((a, b) => order.indexOf(a.distro) - order.indexOf(b.distro));
const rank = { works: 0, "works-with-fix": 1, broken: 2 };
const overall = rows.reduce((w, r) => (rank[r.verdict] > rank[w] ? r.verdict : w), "works");

console.log(`date: ${summary.date.slice(0, 10)}`);
console.log(`verdict: ${overall}`);
console.log("testedOn:");
for (const r of rows) console.log(`  - { distro: ${names[r.distro] ?? r.distro}, version: "${r.distro === "arch" ? "rolling" : r.version}", verdict: ${r.verdict} }`);
console.log(`ciUrl: ${summary.run}`);
