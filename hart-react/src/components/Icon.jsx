// The button or link provides the accessible name. All symbols share a 24px grid.
const paths = {
  instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM17.4 6.6h.05",
  facebook: "M22 12a10 10 0 1 0-11.6 9.87V14.9H7.85V12h2.55V9.8c0-2.5 1.5-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.62.77-1.62 1.56V12h2.76l-.44 2.9h-2.32v6.98A10 10 0 0 0 22 12Z",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5.5 5.5l13 13M18.5 5.5l-13 13",
  search: "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5",
  ticket: "M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6ZM14 5v2m0 4v2m0 4v2",
  lesson: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18m-12.5 5 2.3 2.3 4.7-4.7",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6.5V12l3.5 2",
  goggles: "M2 8Q12 4 22 8l-1 7q-.5 2.5-3 2.5h-2q-1 0-2.5-2a1.9 1.9 0 0 0-3 0q-1.5 2-2.5 2H6q-2.5 0-3-2.5ZM6 10l3-.7m-6 2.8-1 .2m19-.2 1 .2",
  calendarAdd: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M12 13v5m-2.5-2.5h5",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M8 14h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1",
  pin: "M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  previous: "M20 12H4m7-7-7 7 7 7",
  next: "M4 12h16m-7-7 7 7-7 7",
  add: "M5 12h14M12 5v14",
  remove: "M5 12h14",
  expand: "M4 10V4h6m4 16h6v-6M4 4l6.5 6.5M20 20l-6.5-6.5",
  extent: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
  reset: "M3 4v6h6M3.5 10a8.5 8.5 0 1 1 1.4 7",
  mail: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 6l9 7 9-7",
  bell: "M5.5 10a6.5 6.5 0 0 1 13 0c0 4 2 6 2 7h-17c0-1 2-3 2-7ZM10 20a2.3 2.3 0 0 0 4 0M12 2v1",
  lift: "M2 7l20-5M12 5v7m-6-1-1 4a4 4 0 0 0 4 5h7a4 4 0 0 0 4-4v-2M6 16h14m-8-4v4",
  snow: "M12 2v20M3.35 7l17.3 10M3.35 17l17.3-10M9.5 4.5 12 7l2.5-2.5m-5 15L12 17l2.5 2.5M4 10l3.7-.5L7 6m10 12-.7-3.5L20 14m-16 0 3.7.5L7 18M17 6l-.7 3.5 3.7.5",
  forecast: "M7 18a5 5 0 1 1 1-9.9A6.2 6.2 0 0 1 20 10a4.1 4.1 0 0 1-1 8h-1M12 14v7m-3-5.2 6 3.4m-6 0 6-3.4",
  heart: "M12 21 4 13a5.6 5.6 0 1 1 8-8 5.6 5.6 0 1 1 8 8Z",
  file: "M5 3h9l5 5v13H5ZM14 3v5h5M9 12h6m-6 4h4",
  external: "M14 3h7v7m0-7L10 14m0-10H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5",
};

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
