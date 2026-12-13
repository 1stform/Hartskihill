// Vite embeds these strings in publicly readable assets. Avoid credentials
// and mixed content. A loopback feed lets a local preview exercise CORS.
export function validatePublicConfig(env) {
  for (const name of ["VITE_HILL_FEED", "VITE_WEBCAM_URL", "VITE_WAIVER_URL"]) {
    const value = env[name];
    if (!value) continue;
    if (!URL.canParse(value)) throw new Error(name + " must be a public URL.");
    const url = new URL(value);
    const feed = name === "VITE_HILL_FEED";
    const loopback = feed && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.username ||
      url.password ||
      !(value.startsWith("https://") || (loopback && url.protocol === "http:"))
    )
      throw new Error(name + " requires HTTPS without credentials.");
    if (feed && (!url.pathname.endsWith("/hill.json") || url.search || url.hash))
      throw new Error("VITE_HILL_FEED must end in /hill.json.");
  }
  if (env.VITE_HILL_COUNTS === "true" && !env.VITE_HILL_FEED?.startsWith("https://"))
    throw new Error("Visitor counters require an HTTPS staff feed.");
}
