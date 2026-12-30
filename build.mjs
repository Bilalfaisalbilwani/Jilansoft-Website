import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
const out = "dist-out";
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
const skip = new Set(["assets-src", "dist-out", "build.mjs", "vercel.json", "assets-data-placeholder.txt"]);
for (let i = 1; i <= 24; i++) skip.add(`assets-data-${i}.js`);
for (const name of readdirSync(".")) {
  if (skip.has(name) || name.startsWith(".git")) continue;
  cpSync(name, join(out, name), { recursive: true });
}
mkdirSync(join(out, "assets"), { recursive: true });
const removedAssets = new Set(["asset-57.webp.b64","asset-58.webp.b64","asset-61.webp.b64","asset-62.webp.b64","asset-47.webp.b64"]);
const assetFiles = readdirSync("assets-src").filter((n) => !removedAssets.has(n));
for (const name of assetFiles) {
  if (name.endsWith(".b64")) {
    const data = Buffer.from(readFileSync(join("assets-src", name), "utf8"), "base64");
    writeFileSync(join(out, "assets", name.slice(0, -4)), data);
  } else if (name.endsWith(".b64.part1")) {
    const baseName = name.slice(0, -6);
    const parts = assetFiles
      .filter((n) => n.startsWith(baseName + ".part"))
      .sort();
    const joined = parts
      .map((n) => readFileSync(join("assets-src", n), "utf8"))
      .join("");
    const data = Buffer.from(joined, "base64");
    writeFileSync(join(out, "assets", baseName.slice(0, -4)), data);
  }
}
console.log("Static site built into dist-out");
