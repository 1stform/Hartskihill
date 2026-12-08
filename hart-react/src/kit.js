// The taste-skill kit's scripts, loaded as plain files from public/assets
// (never bundled or edited). system.js wires the nav's phone sheet, the
// phone bar, hours and the page's moment; motion.js the hover and press layer
// and the hero's entrance; layout.js the hero's own details. They read the
// page once when they start, so they load after React's first render.
const base = import.meta.env.BASE_URL + "assets/";
let started = false;

function load(file) {
  const script = document.createElement("script");
  script.type = "module";
  script.src = base + file;
  document.body.appendChild(script);
}

export function startKit() {
  if (started || typeof document === "undefined") return;
  if (import.meta.env.MODE === "test") return;
  started = true;
  ["system.js", "motion/motion.js", "layout/layout.js"].forEach(load);
}

// After an in-app visit to a page the kit has not read yet (the home page
// opened from another page), start its hover layer and moment for it. A page's
// effects run before App's, so on a full load this is a no-op and the kit's
// own start reads the page. Both are idempotent: an element is set up once.
// A whole URL, so the dev server hands the file over as it is (it refuses to
// import a public file by its path) and the browser reuses the loaded module.
const fileUrl = (file) => new URL(base + file, location.origin).href;
export function refreshKit() {
  if (!started || typeof document === "undefined") return;
  import(/* @vite-ignore */ fileUrl("motion/motion.js")).then((m) => m.refresh?.());
  import(/* @vite-ignore */ fileUrl("moments/moments.js")).then((m) =>
    document.querySelectorAll("[data-moment]").forEach((el) => m.mount(el)),
  );
}
