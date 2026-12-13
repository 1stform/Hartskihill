// Coordinates follow the 600 × 405 ski development proposal, as viewed from
// above. The same coordinate space drives the drawing, callouts and zooms.
export const views = {
  hill: { label: "Whole hill", x: 0, y: 0, width: 600 },
  base: { label: "Base area", x: 0, y: 131, width: 390 },
  park: { label: "Park area", x: 283, y: 13, width: 322 },
};

export const places = [
  {
    name: "Magic carpet",
    conveyor: true,
    area: "base",
    point: [269, 295],
    pin: [259, 242],
    line: [259, 303, 280, 287],
    edge: "right",
    category: "Beginner",
    text: "The short conveyor sits just above the base buildings. Conveyor-only tickets are available. Anyone walking beside a learner on the snow needs a ticket too.",
    to: "/rates#price-list",
    action: "See ticket prices",
  },
  {
    name: "Left lift line",
    area: "base",
    point: [184, 215],
    pin: [122, 190],
    line: [163, 158, 210, 287],
    edge: "left",
    category: "Base area",
    text: "The lift line on the left runs from the open slope above the base towards the trees in the upper left. Check the signs at the lift for access and difficulty.",
    to: "/hours",
    action: "Check lift status",
  },
  {
    name: "Terrain park",
    area: "park",
    point: [453, 185],
    pin: [480, 257],
    closeUp: [516, 195],
    edge: "right",
    category: "Freestyle features",
    text: "The proposal places the terrain park to the right of the second lift line, just above the curved tree line. Check the entrance signs for available features and closures.",
    to: "/hours",
    action: "Check hill conditions",
  },
  {
    name: "Rental shop & lodge",
    area: "base",
    point: [249, 319],
    pin: [157, 347],
    edge: "below",
    category: "Tickets and equipment",
    text: "Look for rental pickup beside the magic carpet at the base. Buy day tickets at the rental shop or the upstairs concession in the lodge.",
    to: "/pre-book-equipment",
    action: "Reserve equipment",
  },
  {
    name: "Right lift line",
    area: "park",
    point: [446, 110],
    pin: [392, 54],
    line: [414, 198, 461, 72],
    edge: "left",
    category: "Park area",
    text: "This lift line runs up to the small building at the top right of the map. The moguls and terrain park sit on opposite sides of the line.",
    to: "/hours",
    action: "Check lift status",
  },
  {
    name: "Moguls",
    area: "park",
    point: [405, 168],
    pin: [363, 157],
    edge: "left",
    category: "Park area",
    text: "The proposal shows three rows of bumps just to the left of the right-hand lift line. Check the posted trail signs for current access.",
    to: "/hours",
    action: "Check hill conditions",
  },
  {
    name: "Beginner features",
    area: "park",
    point: [515, 112],
    pin: [546, 63],
    edge: "above",
    category: "Park area",
    text: "The proposal shows a separate group of features at the upper right, beyond the narrow stand of trees. For the learning conveyor, look for the magic carpet at the base.",
    to: "/snow-school",
    action: "Find a lesson",
  },
];

// The label is offset from its feature to leave the actual lift or building
// visible. Keep marker and leader positions together when changing the crop.
export function mapPins(view) {
  const { x, y, width } = views[view];
  return places.flatMap((place, index) => {
    if (view !== "hill" && view !== place.area) return [];
    const [px, py] = view !== "hill" && place.closeUp ? place.closeUp : place.pin;
    return [{ index, px, py, left: (px - x) / width, top: (py - y) / ((width * 405) / 600) }];
  });
}

// Find the nearest landmark in screen pixels. A lift is selectable along
// its entire cable, even after zooming. At the base the closest feature wins.
export function landmarkAt(view, width, offsetX, offsetY) {
  const frame = views[view];
  const scale = frame.width / width;
  const x = offsetX * scale + frame.x;
  const y = offsetY * scale + frame.y;
  let nearest = null,
    distance = 22 * scale;
  places.forEach(({ area, line, point }, index) => {
    if (view !== "hill" && area !== view) return;
    let [px, py] = point;
    if (line) {
      const [x1, y1, x2, y2] = line;
      const dx = x2 - x1,
        dy = y2 - y1;
      const position = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy);
      const t = Math.max(0, Math.min(1, position));
      px = x1 + t * dx;
      py = y1 + t * dy;
    }
    const d = Math.hypot(x - px, y - py);
    if (d < distance) {
      nearest = index;
      distance = d;
    }
  });
  return nearest;
}
