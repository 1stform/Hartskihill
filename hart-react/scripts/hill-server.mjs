// Small, optional single-process publisher. The public build contains neither
// the editing UI nor the staff key. Only the read-only feed supports CORS.
import { createServer } from "node:http";
import { readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkBulletin } from "../src/bulletin.mjs";
import { actions } from "../src/metrics.js";
import { getRateTable } from "../src/rates.js";

const root = fileURLToPath(new URL("../",import.meta.url));
const publicFile = resolve(root,"public/hill.json");
const assets = new Map([
  ["/staff", ["staff/index.html","text/html"]],
  ["/staff.js", ["staff/dashboard.js","text/javascript"]],
  ["/staff.css", ["staff/dashboard.css","text/css"]],
  ["/controls.css", ["src/controls.css","text/css"]],
  ["/control.woff2", ["public/fonts/archivo-latin-standard-normal.woff2","font/woff2"]],
  ["/logo.png", ["public/brand/hart-ski-hill-horizontal-blue-440.png","image/png"]],
  ["/text.woff2", ["public/fonts/figtree-latin-wght-normal.woff2","font/woff2"]],
  ["/title.woff2", ["public/fonts/archivo-latin-standard-italic.woff2","font/woff2"]],
]);

export function hillServer({ key, file = publicFile, clock = () => new Date(), visitorOrigin = "" }) {
  if (!key || key.length < 24) throw new Error("Use a random staff key of at least 24 characters.");
  const counts = Object.fromEntries(actions.map(action => [action,0]));
  const since = clock().toISOString();
  const secret = Buffer.from("Bearer " + key);
  if (!existsSync(file)) writeFileSync(file,readFileSync(publicFile),{flag:"wx"});
  return createServer(async (req,res) => {
    const path = req.url.split("?")[0];
    res.setHeader("Cache-Control","no-store");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Content-Security-Policy","default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    res.setHeader("Referrer-Policy","no-referrer");
    const send = (status,value) => {
      res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});
      res.end(JSON.stringify(value));
    };
    try {
      if (req.method === "GET" && path === "/") {
        res.writeHead(302,{Location:"/staff"}); return res.end();
      }
      if (req.method === "GET" && assets.has(path)) {
        const [name,type] = assets.get(path);
        const bytes = readFileSync(resolve(root,name));
        res.writeHead(200,{"Content-Type":type}); return res.end(bytes);
      }
      if (req.method === "GET" && path === "/hill.json") {
        res.setHeader("Access-Control-Allow-Origin","*");
        return send(200,JSON.parse(readFileSync(file,"utf8")));
      }
      if (visitorOrigin && req.method === "POST" && path.startsWith("/count/")) {
        if (req.headers.origin !== visitorOrigin) return send(403,{error:"Unknown site."});
        const action = path.slice(7);
        if (!actions.includes(action)) return send(400,{error:"Unknown counter."});
        res.setHeader("Access-Control-Allow-Origin",visitorOrigin);
        if (req.headers.dnt !== "1" && req.headers["sec-gpc"] !== "1") counts[action]++;
        res.writeHead(204);
        return res.end();
      }
      if (path !== "/api/bulletin") return send(404,{error:"Page not found."});
      const auth = Buffer.from(req.headers.authorization || "");
      if (auth.length !== secret.length || !timingSafeEqual(auth,secret)) return send(401,{error:"Check your staff key."});
      if (req.method === "GET") {
        return send(200,{data:JSON.parse(readFileSync(file,"utf8")), table:getRateTable(), metrics:visitorOrigin ? {since,counts} : undefined});
      }
      if (req.method !== "PUT") return send(405,{error:"Use GET or PUT."});
      if (req.headers["content-type"] !== "application/json") return send(415,{error:"Expected JSON."});
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 100000) return send(413,{error:"Update too large."});
      }
      let input;
      try { input = JSON.parse(body); } catch { return send(400,{error:"Invalid JSON."}); }
      const invalid = checkBulletin(input);
      if (invalid) return send(400,{error:invalid});
      // No await between reading the revision and replacing the snapshot.
      const current = JSON.parse(readFileSync(file,"utf8"));
      if (input.updated !== current.updated) return send(409,{error:"Another edit was published. Reload before saving again."});
      const updated = new Date(Math.max(+clock(),(Date.parse(current.updated) || 0)+1)).toISOString();
      const {report, hours, events, prices, extras} = input;
      const reportChanged = Object.keys(report).some(field => report[field] !== current.report[field]);
      const reported = input.confirmReport === true || reportChanged ? updated : current.reported;
      const data = {updated,reported:Object.values(report).some(v=>v !== "") ? reported : "", report,hours,events,prices,extras};
      const temp = file + "." + randomBytes(8).toString("hex") + ".tmp";
      writeFileSync(temp,JSON.stringify(data,null,2)+"\n",{flag:"wx",mode:0o600});
      renameSync(temp,file);
      return send(200,{data});
    } catch {
      return send(500,{error:"Could not read or write the hill update. Check the server storage."});
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host = process.env.STAFF_HOST || "127.0.0.1";
  const port = Number(process.env.STAFF_PORT || process.env.PORT || 4174);
  const key = process.env.STAFF_KEY || randomBytes(32).toString("base64url");
  if (host !== "127.0.0.1" && !process.env.STAFF_KEY) throw new Error("Set STAFF_KEY before exposing the dashboard.");
  if (host !== "127.0.0.1" && !process.env.HILL_DATA_FILE) throw new Error("Configure persistent HILL_DATA_FILE before remote use.");
  hillServer({ key, file:process.env.HILL_DATA_FILE, visitorOrigin:process.env.VISITOR_ORIGIN }).listen(port,host,() => {
    console.log(`Staff dashboard at http://${host}:${port}/staff`);
    if (!process.env.STAFF_KEY) console.log("Local staff key for this session:",key);
  });
}
