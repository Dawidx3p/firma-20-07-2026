// Stage new HTML pages before updating versions. Commit the updated references with the stylesheet changes.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const htmlFiles = execFileSync("git", ["ls-files", "-z", "--", "*.html"], {
  cwd: root,
  encoding: "utf8",
}).split("\0").filter(Boolean);
const check = process.argv.includes("--check");
const updates = new Map();
const hashes = new Map();

function versionedUrl(url, referringFile) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return url;

  const [withoutFragment, fragment] = url.split(/#(.*)/s, 2);
  const [pathname, query] = withoutFragment.split(/\?(.*)/s, 2);
  const asset = pathname.startsWith("/")
    ? pathname.slice(1)
    : posix.join(posix.dirname(referringFile), pathname);

  if (!hashes.has(asset)) {
    const content = updates.get(asset) ?? readFileSync(join(root, asset));
    hashes.set(asset, createHash("sha256").update(content).digest("hex").slice(0, 12));
  }

  const parameters = new URLSearchParams(query?.replaceAll("&amp;", "&"));
  parameters.set("v", hashes.get(asset));
  const serialized = parameters.toString();
  return `${pathname}?${serialized}${fragment === undefined ? "" : "#" + fragment}`;
}

const chat = "js/chat.js";
const chatSource = readFileSync(join(root, chat), "utf8");
const chatStylesheet = /(stylesheet\.href\s*=\s*new URL\(")([^"]+\.css(?:\?[^"]*)?)(")/;
if (!chatStylesheet.test(chatSource)) {
  throw new Error("Expected the stylesheet URL in js/chat.js");
}
const updatedChat = chatSource.replace(chatStylesheet, (_, before, url, after) =>
  before + versionedUrl(url, chat) + after
);
if (updatedChat !== chatSource) updates.set(chat, updatedChat);

const linkTag = /<link\b[^>]*>/gi;
const stylesheet = /\brel\s*=\s*(["'])stylesheet\1/i;
const stylePreload = /\bas\s*=\s*(["'])style\1/i;
const href = /(\bhref\s*=\s*)(["'])([^"']+)\2/i;
const scriptTag = /<script\b[^>]*>/gi;
const chatSrc = /(\bsrc\s*=\s*)(["'])((?:[^"']*\/)?chat\.js(?:\?[^"']*)?)\2/i;

for (const file of htmlFiles) {
  const path = join(root, file);
  if (!existsSync(path)) continue;
  const source = readFileSync(path, "utf8");
  const updated = source.replace(linkTag, tag => {
    if (!stylesheet.test(tag) && !stylePreload.test(tag)) return tag;
    return tag.replace(href, (_, attr, quote, url) =>
      attr + quote + versionedUrl(url, file).replaceAll("&", "&amp;") + quote
    );
  }).replace(scriptTag, tag => tag.replace(chatSrc, (_, attr, quote, url) =>
    attr + quote + versionedUrl(url, file).replaceAll("&", "&amp;") + quote
  ));

  if (updated !== source) updates.set(file, updated);
}

if (check && updates.size) {
  console.error("Outdated CSS versions. Run node scripts/version-css.mjs:");
  for (const file of updates.keys()) console.error("  " + file);
  process.exitCode = 1;
} else if (check) {
  console.log("CSS versions are current.");
} else {
  for (const [file, content] of updates) writeFileSync(join(root, file), content);
  console.log(`Updated CSS versions in ${updates.size} files.`);
}
