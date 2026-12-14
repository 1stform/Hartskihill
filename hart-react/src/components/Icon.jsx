import paths from "../../brand/digital/icons.json";

// The button or link provides the accessible name. All symbols share a 24px grid.
export default function Icon({ name }) {
  return (
    <svg className={"control-icon icon-" + name} viewBox="0 0 24 24" width="20" height="20"
      fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} fill={name === "facebook" ? "currentColor" : undefined}
        stroke={name === "facebook" ? "none" : undefined} />
    </svg>
  );
}
