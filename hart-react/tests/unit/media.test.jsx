// Lighter media (D-062): WebP copies of the archive's images, offered first
// while each image keeps the archive's own address.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "./render";
import { ContentNode } from "../../src/components/ContentPage";
import webpFor from "../../src/media-webp.json";

const files = (dir) => fs.readdirSync(dir).map((f) => "/" + path.basename(dir) + "/" + f);

describe("WebP copies of the archive's images (D-062)", () => {
  it("maps only archive images that exist to WebP files that exist", () => {
    expect(Object.keys(webpFor).length).toBeGreaterThan(100);
    for (const [src, webp] of Object.entries(webpFor)) {
      expect(fs.existsSync(path.join("public", src)), src).toBe(true);
      expect(webp).toMatch(/^\/media-webp\/[^/]+\.webp$/);
      const bytes = fs.readFileSync(path.join("public", webp));
      expect(bytes.subarray(8, 12).toString(), webp).toBe("WEBP");
    }
  });

  it("keeps no WebP file that no image uses", () => {
    expect(files("public/media-webp").sort()).toEqual([...new Set(Object.values(webpFor))].sort());
  });

  it("serves copies of one file from one WebP", () => {
    expect(webpFor["/media/corporate-adult_1.png"]).toBe(webpFor["/media/corporate-adult_orig.png"]);
  });

  it("offers the WebP first and keeps the archive's address on the image", () => {
    const src = "/media/corporate-adult_1.png";
    const { container } = render(<ContentNode node={{ tag: "img", src, alt: "Adult pass" }} />);
    const picture = container.querySelector("picture");
    expect(picture.style.display).toBe("contents");
    expect(picture.querySelector("source").getAttribute("type")).toBe("image/webp");
    expect(picture.querySelector("source").getAttribute("srcset")).toBe(webpFor[src]);
    expect(picture.querySelector("img").getAttribute("src")).toBe(src);
  });

  it("leaves an image with no WebP as a plain image", () => {
    const { container } = render(
      <ContentNode node={{ tag: "img", src: "/media/no-such.gif", alt: "" }} />,
    );
    expect(container.querySelector("picture")).toBeNull();
    expect(container.querySelector("img").getAttribute("src")).toBe("/media/no-such.gif");
  });
});
