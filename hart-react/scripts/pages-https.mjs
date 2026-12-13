// Run after a Pages deployment. Only the GitHub API requests carry a token.
// A successful HTTPS request verifies the certificate chain and host name.
import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export async function securePages({ repository, token, request = fetch }) {
  if (!token || !/^[\w.-]+\/[\w.-]+$/.test(repository))
    throw Error("Missing Pages credentials.");
  const api = "https://api.github.com/repos/" + repository + "/pages";
  const send = (url, opts = {}) =>
    request(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      ...opts,
    });
  const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" };
  const metadata = await send(api, { headers });
  if (!metadata.ok) throw Error("Pages settings unavailable (HTTP " + metadata.status + ").");
  const { html_url, https_enforced } = await metadata.json();
  const url = new URL(html_url);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password)
    throw Error("Invalid Pages URL.");
  url.protocol = "https:";
  const secure = url.href;
  const site = await send(secure, { method: "HEAD" });
  if (!site.ok) throw Error("Could not verify the HTTPS site (HTTP " + site.status + ").");
  if (!https_enforced) {
    const enforce = await send(api, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ https_enforced: true }),
    });
    if (!enforce.ok)
      throw Error("Could not enable Enforce HTTPS (HTTP " + enforce.status + ").");
  }
  url.protocol = "http:";
  const redirect = await send(url.href, { method: "HEAD" });
  const location = redirect.headers.get("location");
  if (
    ![301, 302, 307, 308].includes(redirect.status) ||
    !location ||
    new URL(location, url).href !== secure
  )
    throw Error("Pages has not confirmed an HTTP redirect to the HTTPS site.");
  return secure;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const address = await securePages({
    repository: process.env.GITHUB_REPOSITORY,
    token: process.env.GH_TOKEN,
  });
  console.log("Verified TLS and HTTP redirect for", address);
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, "url=" + address + "\n");
}
