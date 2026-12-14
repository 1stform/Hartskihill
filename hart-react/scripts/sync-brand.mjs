// Copy only the public design references and website assets from the Hart pack.
// The ZIP stays in Brands. Keep desktop fonts and printer packages out of the site.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (!process.argv[2]) throw Error("Usage: node scripts/sync-brand.mjs /path/to/hart-ski-hill.zip");
const archive = resolve(process.argv[2]);
const root = fileURLToPath(new URL("../", import.meta.url));
const read = entry => execFileSync("unzip", ["-p", archive, entry]);
const manifest = read("brandkit-pack.json");
const definition = read("brand.json");
const kit = JSON.parse(manifest);
const brand = JSON.parse(definition);
if (kit.format !== "brandkit-pack" || kit.id !== "hart-ski-hill" ||
    brand.id !== kit.id || brand.version !== kit.brandVersion) {
  throw Error("Expected a matching Hart Ski Hill brand and pack manifest.");
}

// Read and validate the whole selection before writing to the checkout.
const files = new Map([
  ["brand/brandkit-pack.json", manifest],
  ["brand/brand.json", definition],
  ["brand/USE.md", read("USE.md")],
  ["brand/ARTWORK.md", read("artwork/README.md")],
  ["brand/digital/README.md", read("digital/README.md")],
  ["brand/digital/icons.json", read("digital/icons.json")],
  ["brand/fonts/README.md", read("fonts/README.md")],
]);
for (const name of ["Archivo", "Figtree", "Gabarito"]) {
  files.set("brand/fonts/" + name + "-OFL.txt", read("fonts/" + name + "-OFL.txt"));
}
for (const name of ["faces.css", "archivo-latin-standard-normal.woff2", "archivo-latin-standard-italic.woff2",
  "figtree-latin-wght-normal.woff2", "gabarito-latin-wght-normal.woff2"]) {
  files.set("public/fonts/" + name, read("fonts/web/" + name));
}
for (const shape of ["primary", "mark", "avatar", "horizontal"]) {
  const name = "hart-ski-hill-" + shape + "-blue.png";
  files.set("public/brand/" + name, read("artwork/" + name));
}
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const checksum = {
  version: kit.brandVersion,
  zipSha256: hash(readFileSync(archive)),
  files: Object.fromEntries(Array.from(files, ([name, bytes]) => [name, hash(bytes)])),
};
for (const [name, bytes] of files) {
  const file = resolve(root, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
}
writeFileSync(resolve(root, "tests/fixtures/brand-manifest.json"), JSON.stringify(checksum, null, 2) + "\n");
console.log("Synced", brand.name, kit.brandVersion, "from", archive);
