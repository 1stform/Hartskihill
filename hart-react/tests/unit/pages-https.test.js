import { it, expect, vi } from "vitest";
import { securePages } from "../../scripts/pages-https.mjs";

function setup({ enforced = false, https = 200, permission = 204, redirect = true } = {}) {
  const request = vi.fn(async (address, options) => {
    if (address.startsWith("https://api.github.com/")) {
      if (options.method === "PUT") return new Response(null, { status: permission });
      return Response.json({ html_url: "http://example.org/hill/", https_enforced: enforced });
    }
    if (address === "https://example.org/hill/") return new Response(null, { status: https });
    if (address === "http://example.org/hill/")
      return new Response(
        null,
        redirect
          ? { status: 301, headers: { location: "https://example.org/hill/" } }
          : { status: 200 },
      );
    throw Error("Unexpected request");
  });
  const verify = () => securePages({ repository: "example/hill", token: "unit-test", request });
  return { request, verify };
}

it("verifies TLS before turning on HTTPS, with no credentials sent to the website", async () => {
  const { request, verify } = setup();
  await expect(verify()).resolves.toBe("https://example.org/hill/");
  const calls = request.mock.calls;
  expect(calls.map(([url]) => url)).toEqual([
    "https://api.github.com/repos/example/hill/pages",
    "https://example.org/hill/",
    "https://api.github.com/repos/example/hill/pages",
    "http://example.org/hill/",
  ]);
  expect(calls[2][1].method).toBe("PUT");
  expect(JSON.parse(calls[2][1].body)).toEqual({ https_enforced: true });
  for (const i of [1, 3]) expect(calls[i][1].headers).toBeUndefined();
});
it("avoids writes on an already secured deployment", async () => {
  const { request, verify } = setup({ enforced: true });
  await verify();
  expect(request.mock.calls.some(([, o]) => o.method === "PUT")).toBe(false);
});
it("leaves enforcement alone if the HTTPS site fails", async () => {
  const { request, verify } = setup({ https: 503 });
  await expect(verify()).rejects.toThrow(/503/);
  expect(request).toHaveBeenCalledTimes(2);
});
it("reports an integration that lacks write access", async () => {
  await expect(setup({ permission: 403 }).verify()).rejects.toThrow(/403/);
});
it("reports missing redirects even if the setting is on", async () => {
  await expect(setup({ enforced: true, redirect: false }).verify()).rejects.toThrow(/redirect/);
});
