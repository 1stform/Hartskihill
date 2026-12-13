import { TOKENS } from "./tokens";
import { mapPins, places, views } from "./hillMap";

// Outline, shelter belts and islands traced in the proposal's image coordinates.
const hill =
  "M31 309Q40 182 105 101L219 139 316 128 471 42 570 83Q580 190 484 232L390 224 284 378Q132 385 31 309Z";
const forest = [
  // Upper tree line wraps around both ends of the hill.
  "M23 310Q39 281 39 239L47 184 71 149Q69 119 109 92Q128 86 161 107L206 120 223 132 255 124 288 119 310 120 342 97 364 91 370 77 395 79 412 52 449 37 474 36 508 46 536 61 576 78 563 142 545 134 552 97Q539 63 471 58L420 106 363 120 327 142 285 154 231 158 202 145 161 151 133 115 112 126Q142 183 111 197L81 210 54 240 45 283 56 318Z",
  // Lower edge of the park and the trees below the base buildings.
  "M254 346L274 350 301 327 299 311 328 292 361 237 375 209Q424 210 488 228L460 236 411 229 383 260 354 299 320 332 302 362 291 383 269 382 272 365Z",
  // Tree islands across the left and middle slopes.
  "M55 258Q65 292 83 317Q58 302 55 258Z",
  "M72 281L85 263 103 284 99 306 80 295Z",
  "M91 244L100 218 118 211 108 239 103 261Z",
  "M114 291L117 275 134 285 160 311 134 304Z",
  "M143 249L155 235 180 280 168 288Z",
  "M161 179L165 175 203 273 193 261Z",
  "M168 163L178 165 217 263 201 238Z",
  "M230 169Q279 171 332 156L342 164 314 177 261 184Z",
  "M262 204L277 191 303 201 266 219Z",
  "M276 312L288 299 293 318 279 338Z",
  // Two small stands divide the park.
  "M465 100L473 82 492 143 479 137 472 145Z",
  "M486 195L495 175 513 166 504 181Z",
];

// Scatter seeded spruce crowns over the traced areas. Work in unscaled
// coordinates so the forest stays identical in all three views.
function woods(ctx) {
  const mask = new Path2D(forest.join(" "));
  let seed = 2204;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees = [];
  ctx.save();
  ctx.resetTransform();
  for (let y = 29; y < 390; y += 3.8) {
    for (let x = 22; x < 584; x += 4.4) {
      const tx = x + random() * 4.4,
        ty = y + random() * 3.8;
      if (ctx.isPointInPath(mask, tx, ty, "evenodd")) {
        trees.push([tx, ty, 3 + random() * 3.7, Math.floor(random() * 3)]);
      }
    }
  }
  ctx.restore();
  ctx.fillStyle = "#254e50";
  ctx.fill(mask, "evenodd");
  const crown = new Path2D(
    "M0 -1.6L.39 -.82 .24 -.87 .59 -.29 .42 -.34 .77 .3 0 .58 -.77 .3 -.42 -.34 -.59 -.29 -.24 -.87 -.39 -.82Z",
  );
  const light = new Path2D("M0 -1.6L0 .56 -.74 .3 -.42 -.34 -.59 -.29 -.24 -.87 -.39 -.82Z");
  const snow = new Path2D("M0 -1.61L.36 -.86 0 -1.06 -.38 -.85Z");
  const shades = ["#143e46", "#1a474c", "#24575a"];
  const highlights = ["#396b65", "#4b8072", "#568577"];
  for (const [x, y, radius] of trees) {
    ctx.fillStyle = "rgba(48,84,109,.13)";
    ctx.beginPath();
    ctx.ellipse(
      x + radius * 0.54,
      y + radius * 0.58,
      radius * 1.12,
      radius * 0.58,
      0.45,
      0,
      2 * Math.PI,
    );
    ctx.fill();
  }
  for (const [x, y, radius, tone] of trees) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    ctx.fillStyle = shades[tone];
    ctx.fill(crown);
    ctx.fillStyle = highlights[tone];
    ctx.fill(light);
    ctx.fillStyle = "#a1c1b3";
    ctx.fill(snow);
    ctx.restore();
  }
}

export default function drawHillMap(canvas, view) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { x, y, width } = views[view];
  const scale = canvas.width / width;
  ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  const fill = (colour, path) => {
    ctx.fillStyle = colour;
    ctx.fill(new Path2D(path));
  };
  const line = (colour, weight, path) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = weight;
    ctx.stroke(new Path2D(path));
  };
  const dot = (x, y, radius, colour) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  };
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.fillStyle = "#dcebec";
  ctx.fillRect(0, 0, 610, 405);
  // Fine contour lines sit outside the snow, away from the lift markings.
  for (let i = 0; i < 16; i++) {
    const z = 14 * i;
    line(
      "#c7dddd",
      0.65,
      `M${225 + z} 420C${392 + z} ${333 + z} ${334 + z} ${218 + z} 610 ${201 + z}`,
    );
    line("#ccdfdf", 0.58, `M-5 ${92 + z}Q${33 + z / 4} ${-5 + z} ${165 + z} -8`);
  }
  ctx.save();
  ctx.translate(2, 5);
  fill("#a7c6cb", hill);
  ctx.restore();
  fill("#f9fcfd", hill);
  // Snow in the lee of the trees.
  fill(
    "#e3eff4",
    "M46 291L105 113 162 112 247 135 352 106 455 52 490 55Q328 178 226 182C200 189 239 244 221 275L151 149Q79 219 46 291Z",
  );
  fill("#eaf3f7", "M72 332Q157 364 255 356L362 231Q327 325 271 376Q148 376 72 332Z");
  fill("#e3eff4", "M460 77L474 52Q550 68 559 109Q512 65 503 138Q485 159 472 143Z");
  woods(ctx);

  const ink = TOKENS.night,
    red = "#c43b26";
  function lift(x1, y1, x2, y2) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
    const cable = "M0 0H" + length;
    line("white", 5, cable);
    line(red, 2.6, cable);
    for (let i = 1; i < 5; i++) {
      const p = (length * i) / 5;
      line(ink, 1.5, `M${p} -3.5V3.5`);
    }
    for (const end of [0, length]) {
      dot(end, 0, 3.5, "white");
      dot(end, 0, 2.7, red);
      dot(end, 0, 1.1, "white");
    }
    ctx.restore();
  }
  for (const place of places) {
    if (place.line && !place.conveyor) lift(...place.line);
  }

  // Short conveyor and the group of roofs just below it.
  const [cx, cy, ex, ey] = places.find((p) => p.conveyor).line;
  const belt = `M${cx} ${cy}L${ex} ${ey}`;
  line(ink, 6.5, belt);
  line(TOKENS["hart-blue"], 4, belt);
  ctx.setLineDash([0.12, 3.6]);
  line(ink, 1.6, belt);
  ctx.setLineDash([]);
  function roof(x, y, w, h, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#b6ced9";
    ctx.fillRect(-w / 2 + 2, -h / 2 + 3, w, h);
    ctx.fillStyle = "#812c26";
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = "#dd5030";
    ctx.fillRect(-w / 2, -h / 2, w, h * 0.56);
    ctx.fillStyle = "#ffa675";
    ctx.fillRect(-w / 2, -h / 2, w, 1);
    ctx.restore();
  }
  roof(184, 328, 13, 8, -0.43);
  roof(258, 327, 12, 10, -0.57);
  roof(251, 318, 32, 11, -0.57);
  roof(475, 63, 13, 8, 0.08);

  // The park boundary, banked turns, jumps and three rows of moguls.
  line(
    "#ce694d",
    1.45,
    "M481 71L503 157M489 65Q528 65 544 92M490 79Q500 80 503 91M431 199Q454 211 480 196",
  );
  for (const x of [398, 405, 412]) {
    for (let i = 0; i < 6; i++) {
      const dx = x + (i % 2) * 1.6;
      dot(dx, 159 + i * 3.5, 1.55, "#bd5b43");
      dot(dx - 0.4, 158.5 + i * 3.5, 0.96, "#ffcc91");
    }
  }
  for (const [px, py] of [
    [445, 162],
    [477, 190],
    [502, 124],
    [532, 107],
    [529, 126],
    [458, 112],
    [442, 139],
  ]) {
    fill("#c2d9e5", `M${px - 4} ${py + 2}l2 -5h4l2 5Z`);
    line("#b5583d", 1.1, `M${px - 4} ${py + 2}l2 -5h4l2 5Z`);
  }
  line("#b5583d", 1.6, "M500 100V112M505 100V112");
  for (let i = 0; i < 8; i++) dot(421 + i * 1.5, 194 - i * 4, 1.4, "#39604a");

  for (const { index, px, py } of mapPins(view)) {
    const [tx, ty] = places[index].point;
    const leader = `M${px} ${py}L${tx} ${ty}`;
    const weight = width / 600;
    line("white", 3 * weight, leader);
    line(ink, 1.15 * weight, leader);
    dot(tx, ty, 3.3 * weight, "white");
    dot(tx, ty, 2.4 * weight, ink);
  }
}
