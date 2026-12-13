// WebP copies of the archive's photographs (D-062): `npm run make:webp`.
//
// The archive's files in public/media stay byte-identical (AC-014k): page
// content keeps their addresses, and links to a full-size original still
// open it. This writes a smaller WebP of each image the pages show into
// public/media-webp/ and the map src/media-webp.json, which the page
// renderer reads to offer the WebP first (<picture>). Files that are copies
// of each other share one WebP. An image whose WebP would not be at least
// 10% smaller keeps its original.
//
// Needs `cwebp` (Homebrew: `brew install webp`). Run it again when content
// gains or changes an image; the output is committed, so builds need no tool.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(project, "src/content");
const outDir = path.join(project, "public/media-webp");
const mapFile = path.join(project, "src/media-webp.json");
// Twice the widest the content column draws an image, for sharp screens.
const MAX_WIDTH = 1600;

// Every <img> address in the page content.
function imageSources(node, out) {
  if (Array.isArray(node)) node.forEach((n) => imageSources(n, out));
  else if (node && typeof node === "object") {
    if (node.tag === "img" && typeof node.src === "string") out.add(node.src);
    Object.values(node).forEach((v) => imageSources(v, out));
  }
  return out;
}
function jsonFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? jsonFiles(path.join(dir, e.name))
      : e.name.endsWith(".json")
        ? [path.join(dir, e.name)]
        : [],
  );
}

// The pixel width of a PNG or JPEG, read from its header.
function widthOf(buf) {
  if (buf.subarray(1, 4).toString() === "PNG") return buf.readUInt32BE(16);
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) return null;
      const marker = buf[i + 1];
      const length = buf.readUInt16BE(i + 2);
      // SOF0–SOF15 hold the frame size, except DHT (C4), JPG (C8), DAC (CC).
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return buf.readUInt16BE(i + 7);
      i += 2 + length;
    }
  }
  return null;
}

const sources = new Set();
for (const file of jsonFiles(contentDir))
  imageSources(JSON.parse(fs.readFileSync(file, "utf8")), sources);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const byHash = new Map();
const map = {};
let before = 0;
let after = 0;
for (const src of [...sources].sort()) {
  if (!/^\/media\/[^/]+\.(png|jpe?g)$/i.test(src)) continue;
  const input = path.join(project, "public", src);
  if (!fs.existsSync(input)) continue;
  const buf = fs.readFileSync(input);
  const hash = crypto.createHash("sha256").update(buf).digest("hex");
  if (!byHash.has(hash)) {
    // Named after the first page address that uses it; a second file with
    // the same name (x.png and x.jpg) gets part of its hash.
    let name = path.basename(src).replace(/\.[^.]+$/, "") + ".webp";
    if (fs.existsSync(path.join(outDir, name))) name = name.replace(".webp", "-" + hash.slice(0, 8) + ".webp");
    const output = path.join(outDir, name);
    const png = /\.png$/i.test(src);
    const width = widthOf(buf);
    execFileSync("cwebp", [
      "-quiet",
      "-m", "6",
      "-metadata", "none",
      ...(png ? ["-q", "85", "-alpha_q", "100", "-sharp_yuv"] : ["-q", "80"]),
      ...(width && width > MAX_WIDTH ? ["-resize", String(MAX_WIDTH), "0"] : []),
      input,
      "-o", output,
    ]);
    const size = fs.statSync(output).size;
    if (size > buf.length * 0.9) {
      fs.rmSync(output);
      byHash.set(hash, null);
    } else {
      byHash.set(hash, { url: "/media-webp/" + name, size });
    }
  }
  const webp = byHash.get(hash);
  before += buf.length;
  if (webp) {
    map[src] = webp.url;
    after += webp.size;
  } else after += buf.length;
}
fs.writeFileSync(mapFile, JSON.stringify(map, null, 1) + "\n");
const mb = (n) => (n / 1e6).toFixed(1) + " MB";
console.log(
  `${Object.keys(map).length} of ${sources.size} images have a WebP; ` +
    `${[...byHash.values()].filter(Boolean).length} files. ` +
    `Shown images: ${mb(before)} → ${mb(after)}.`,
);
