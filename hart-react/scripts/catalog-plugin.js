import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Navigation only needs route metadata. Keep the searchable archive in a
// separate chunk until a visitor uses search.
export function catalogPlugin() {
  const source = fileURLToPath(new URL("../src/content/catalog.json", import.meta.url));
  return {
    name: "hart-route-metadata",
    resolveId(id) {
      if (id === "virtual:hart-routes") return "\0" + id;
    },
    load(id) {
      if (id !== "\0virtual:hart-routes") return;
      this.addWatchFile(source);
      const pages = JSON.parse(readFileSync(source, "utf8"));
      return (
        "export default " + JSON.stringify(pages.map(({ search, ...metadata }) => metadata))
      );
    },
  };
}
