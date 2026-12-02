// The Hart Ski Hill mountain, taken from the brand kit (brand/brand.json
// `symbol`). tests/unit/brand-source.test.js checks these constants against
// the kit, so they cannot drift (AC-004c).
export const MOUNTAIN_VIEWBOX = "0 0 297.7 143.32";
export const MOUNTAIN_OFFSET = "translate(-19.85 -16.32)";
export const MOUNTAIN_PATH =
  "M 21,157.3 C 52.3,137.4 77.1,111.2 99.3,81.7 L 146.6,19.2 Q 149.2,15.4 152.1,19.0 L 176.9,49.7 C 184.5,58.7 194.8,61.4 205.6,57.2 Q 209.0,55.9 211.2,60.0 C 237.0,103.7 271.6,130.0 316.1,157.4 Q 318.2,159.0 314.8,159.4 C 287.1,160.9 263.0,155.5 250.2,145.6 C 245.2,141.4 241.6,135.3 239.4,129.3 L 245.0,131.0 C 240.3,125.2 237.0,119.0 234.7,113.2 L 240.2,115.4 C 235.1,108.7 231.7,101.9 228.7,95.5 C 225.5,102.1 221.1,109.4 216.8,115.0 L 222.0,112.9 C 219.7,119.0 215.9,125.3 211.7,131.2 L 217.1,129.9 C 214.2,136.6 210.2,142.2 205.6,146.1 C 199.4,139.0 195.0,132.7 192.3,126.5 L 202.0,130.2 C 194.1,120.7 187.0,108.2 183.4,98.3 L 193.2,101.4 C 185.8,91.7 179.7,79.5 173.8,67.6 C 168.1,79.8 162.2,91.7 154.3,101.5 L 164.1,98.1 C 160.4,108.7 153.3,120.6 145.2,130.4 L 154.2,126.8 C 151.6,134.0 147.8,140.7 143.5,145.4 C 136.2,140.8 131.4,133.5 127.9,124.1 L 134.3,126.1 C 128.5,119.2 124.1,110.8 121.0,102.5 L 127.3,104.9 C 121.2,97.1 116.8,87.6 112.8,79.6 C 108.7,88.0 103.8,97.1 97.3,104.5 L 104.0,102.3 C 101.0,111.1 95.8,119.9 89.5,126.5 L 96.8,123.9 C 90.8,137.0 82.8,144.6 68.6,150.0 C 51.1,156.6 35.2,159.8 21.4,158.8 Q 19.4,158.6 21,157.3 Z";
// Maps the kit symbol onto a 0–1 objectBoundingBox (1/297.7, 1/143.32).
export const MOUNTAIN_CLIP_TRANSFORM =
  "scale(0.0033591 0.0069774) " + MOUNTAIN_OFFSET;
export const MOUNTAIN_CLIP_ID = "hart-mountain-clip";

export function Mountain({ className, title }) {
  return (
    <svg
      className={className}
      viewBox={MOUNTAIN_VIEWBOX}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
    >
      <path transform={MOUNTAIN_OFFSET} d={MOUNTAIN_PATH} />
    </svg>
  );
}

// Zero-size SVG that defines the hero photo mask (D-034, AC-004a).
export function MountainClip() {
  return (
    <svg
      className="clip-defs"
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
    >
      <clipPath id={MOUNTAIN_CLIP_ID} clipPathUnits="objectBoundingBox">
        <path d={MOUNTAIN_PATH} transform={MOUNTAIN_CLIP_TRANSFORM} />
      </clipPath>
    </svg>
  );
}

// A kit pattern (Range, Night run or Treeline) drawn as a real, measurable
// element that layouts keep clear of text, focus rings and logos (D-025).
export function PatternLayer({ className = "" }) {
  return <span className={"pattern-layer " + className} aria-hidden="true" />;
}
