import { expect, it } from "vitest";
import { landmarkAt, mapPins, places, views } from "../../src/hillMap";

it("follows the placement of the two lifts, short conveyor and park in the aerial proposal", () => {
  const feature = (x, y) => places[landmarkAt("hill", 600, x, y)]?.name;
  expect(feature(163, 158)).toBe("Left lift line");
  expect(feature(210, 287)).toBe("Left lift line");
  expect(feature(414, 198)).toBe("Right lift line");
  expect(feature(461, 72)).toBe("Right lift line");
  expect(feature(269, 295)).toBe("Magic carpet");
  expect(feature(251, 318)).toBe("Rental shop & lodge");
  expect(feature(401, 164)).toBe("Moguls");
  expect(feature(458, 185)).toBe("Terrain park");
  expect(feature(516, 112)).toBe("Beginner features");
  expect(feature(300, 220)).toBeUndefined();
});

it.each(Object.keys(views))(
  "keeps 44px targets clear of each other in the %s view at phone width",
  (view) => {
    const { x, y, width } = views[view];
    const projectedWidth = 272;
    const projectedHeight = (projectedWidth * 405) / 600;
    const pins = mapPins(view);
    expect(pins.length).toBe({ hill: 7, base: 3, park: 4 }[view]);
    for (const pin of pins) {
      const [targetX, targetY] = places[pin.index].point;
      expect(
        landmarkAt(
          view,
          projectedWidth,
          ((targetX - x) * projectedWidth) / width,
          ((targetY - y) * projectedWidth) / width,
        ),
      ).toBe(pin.index);
      const cx = pin.left * projectedWidth,
        cy = pin.top * projectedHeight;
      expect(
        Math.min(cx, cy, projectedWidth - cx, projectedHeight - cy),
      ).toBeGreaterThanOrEqual(22);
      for (const other of pins) {
        if (other.index === pin.index) continue;
        expect(
          Math.max(
            Math.abs(cx - other.left * projectedWidth),
            Math.abs(cy - other.top * projectedHeight),
          ),
        ).toBeGreaterThanOrEqual(44);
      }
    }
  },
);
