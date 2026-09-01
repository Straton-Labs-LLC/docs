import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const config = JSON.parse(read("docs.json"));
const pages = readdirSync(root).filter((file) => extname(file) === ".mdx");

assert.equal(config.name, "Mimic Docs", "docs.json must use the Mimic site name");
assert.equal(config.navbar?.primary?.href, "https://app.trymimic.ai/login");
assert.equal(config.footer?.socials?.github, "https://github.com/Straton-Labs-LLC");

for (const asset of [config.favicon, config.logo?.light, config.logo?.dark]) {
  assert(asset?.startsWith("/"), `asset path must be root-relative: ${asset}`);
  assert(existsSync(new URL(asset.slice(1), root)), `configured asset not found: ${asset}`);
}

function collectNavigationPages(items, result = []) {
  for (const item of items ?? []) {
    if (typeof item === "string") result.push(item);
    else collectNavigationPages(item.pages, result);
  }
  return result;
}

for (const page of collectNavigationPages(config.navigation?.pages)) {
  assert(existsSync(new URL(`${page}.mdx`, root)), `navigation page not found: ${page}.mdx`);
}

const sources = new Map(pages.map((page) => [page, read(page)]));

for (const [page, source] of sources) {
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---/);
  assert(frontmatter, `${page} must start with YAML frontmatter`);
  assert(/^title:\s*.+$/m.test(frontmatter[1]), `${page} needs a title`);
  assert(/^description:\s*.+$/m.test(frontmatter[1]), `${page} needs a description`);

  const linkPattern = /(?:\]\(|href=["'])(\/[^)"'#?\s]*)/g;
  for (const match of source.matchAll(linkPattern)) {
    const target = match[1] === "/" ? "index" : match[1].replace(/^\//, "").replace(/\/$/, "");
    assert(existsSync(new URL(`${target}.mdx`, root)), `${page} links to missing page: ${match[1]}`);
  }
}

const publishedSource = [
  read("docs.json"),
  read("favicon.svg"),
  read("logo/light.svg"),
  read("logo/dark.svg"),
  ...sources.values(),
].join("\n");

const forbidden = [
  "Mintlify Starter Kit",
  "hi@mintlify.com",
  "https://app.mintlify.com",
  "https://x.com/mintlify",
  "https://linkedin.com/company/mintlify",
  "Write a short description of your product here",
  "Welcome to your project",
  "npm install your-package",
  "your-cli init",
  "your-cli start",
  "Starter Kit",
];

for (const value of forbidden) {
  assert(!publishedSource.includes(value), `published docs still contain starter value: ${value}`);
}

assert(!read("README.md").includes("](/ai-tools)"), "README still links to missing /ai-tools route");

console.log(`Validated docs.json and ${pages.length} MDX pages.`);
