import pages from "./content/catalog.json";

export { pages };
export const pathFor = (key) => (key === "index" ? "/" : "/" + key + ".html");
export function currentKey() {
  return (
    decodeURIComponent(location.pathname)
      .replace(/^\/+|\/+$/g, "")
      .replace(/\/index\.html$/, "")
      .replace(/\.html$/, "") || "index"
  );
}
export const directions =
  "https://www.google.com/maps/search/?api=1&query=53.9836278,-122.7925074";
export const donate =
  "https://checkout.square.site/merchant/ML52P9BRBGM6W/checkout/DNLZ4ZOUNHYC2VFIZRXIMEEQ";
export const groups = ["Visitor guide", "The hill", "News archive", "Sponsors"];
export const pageByKey = Object.fromEntries(
  pages.map((page) => [page.key, page]),
);
