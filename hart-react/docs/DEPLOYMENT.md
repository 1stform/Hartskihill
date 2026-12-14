# Hart Ski Hill deployment and operations

This local preview uses the pre-animation branch’s deployment files. The instructions below for the Render blueprint, Pages variables and HTTPS verification apply to the deployment setup on the main branch. The staff dashboard needs a separate Node service with persistent storage. A build works without that service using the checked-in public bulletin. A blank bulletin deliberately shows unconfirmed conditions and no forthcoming events.

## Before moving the club domain

- The contact page replaces the [old Weebly inquiry form](https://www.hartskihill.com/contact.html#form-508220330758451947) with a preview. It sends and stores nothing. Keep the preview label until the club selects a recipient and Cloudflare delivery has been connected and verified. Keep recipient configuration on the server. The contact phone and email links work independently.
- The [District 57 booking form](https://www.hartskihill.com/snow-school.html#form-582531768784212687) still runs on Weebly. Replace the booking link before moving the domain to avoid sending visitors back to the same page. The District 57 topic on the contact page is only an inquiry preview. Individual lessons use the separate [Hart Snow School site](https://www.hartsnowschool.com/).
- Archived posts link to the old site to add comments. If comments are retired, remove those submission links and keep the published comments. Preserve the old news subscription URL by serving the archived feed at `/1/feed` or redirecting it to `/media/feed.xml`.

## Publish the staff dashboard

1. Review hosting costs and the club’s privacy requirements before provisioning resources. The repository’s Render blueprint in `render.yaml` on the main branch defines a paid Starter service with one instance and a 1 GB disk. Connect the repository to Render Blueprints and review the proposed service before applying it. Alternatively, use an existing HTTPS Node host with a persistent volume.
2. Run Node 22.12 or newer from `hart-react`. Start with `node scripts/hill-server.mjs`. Set `STAFF_HOST=0.0.0.0` inside the service behind TLS. The service uses `STAFF_PORT`, then `PORT`, then 4174. Set `HILL_DATA_FILE=/var/data/hill.json` on the mounted disk. Only one process should write this file.
3. Keep `STAFF_KEY` in the host’s secret store. The blueprint generates it. On another host generate a random 32-byte secret and supply it as an environment variable. Share it privately with authorized staff, rotate when access changes and restrict the editor and API at the host where possible. Never put this key in the visitor build, a Vite variable or a URL.
4. Confirm `GET /hill.json` works without authentication and `GET /api/bulletin` returns 401 without the key. The browser needs public read access to the feed. Keep credentials and personal details out of all bulletin fields.
5. Sign in at `https://<service-host>/staff`. Publish a confirmed update and verify it from the public feed. Restart the service and verify the update persists. Back up the mounted volume regularly. To restore, stop the writer, replace the snapshot with the last verified backup and restart.

## Configure the visitor build

Set the repository’s **Settings → Secrets and variables → Actions → Variables** before the next Pages build. Each value is public. Leave unused variables empty.

| Variable | Purpose |
| --- | --- |
| `VITE_HILL_FEED` | Public HTTPS URL ending in `/hill.json`, with no query string or credentials. Rebuild once after connecting or changing the host. |
| `VITE_WEBCAM_URL` | Club-approved HTTPS viewer link on the hours page. Check that the image and timestamp are current. |
| `VITE_WAIVER_URL` | Public entry page for a club-approved HTTPS signing provider. Retain the adult pickup signature requirement unless the club changes its policy. |
| `VITE_HILL_COUNTS` | Optional. Set to `true` only after approval and configure `VISITOR_ORIGIN` on the staff service to the exact visitor origin, for example `https://proto.amrad.ca` without a path or trailing slash. |

The service counts allowlisted actions in memory when enabled. These include page views, checkout link clicks and searches with no results. Staff see aggregate counts after signing in. Restarting clears counts. Requests omit cookies, referrer, search text, estimates and identifiers. Global Privacy Control and Do Not Track suppress counts. Hosting providers may retain network logs. Review their policies and update the club’s privacy notice before enabling.

## Verify the release

1. Run `npm ci`, `npm test` and `npm run test:e2e` in `hart-react`. Configure **Settings → Pages → Source → GitHub Actions**. The workflow publishes `dist/` on a push to `main` or a manual run.
2. Check the workflow’s HTTPS step on the main branch. It requests the HTTPS page to verify its certificate before enabling HTTPS using the workflow’s Pages write permission. It also checks the HTTP response redirects to the same page. A warning leaves the deployment available. If the setting is still off, select **Settings → Pages → Enforce HTTPS** once the certificate is ready. If this is a project inheriting the owner’s domain, check the owner site’s Pages setting as well. The browser redirect in `index.html` only helps visitors with JavaScript enabled.
3. Check the deployment from a network that can reach the public host. For the currently configured domain, the first response below should redirect to HTTPS, the second should succeed with a trusted certificate, and GitHub should report `https_enforced` as true.

```sh
curl -I http://proto.amrad.ca/Hartskihill/
curl -fI https://proto.amrad.ca/Hartskihill/
gh api repos/1stform/Hartskihill/pages --jq '{html_url,https_enforced,https_certificate}'
```

4. Check the homepage, `/hours`, `/events` and `/rates#trip` under the project subdirectory. A published change should reach a visible tab within about one minute. Today’s observations expire at midnight in Prince George. A closure overrides lift availability. Confirm half-day times, family coverage, age-five policy, package prices, lesson availability and authorized team introductions with the club. Enter these in the staff dashboard. Update Square, Booqable and Snow School inventories separately.
5. Test the forecast from the public site. It contacts Open-Meteo only on request. Review their [terms](https://open-meteo.com/en/terms) before launch. Verify provider links and the club phone number. Opening and closure alerts require the tab to stay open. Browser permissions and background throttling affect delivery. Lost and found creates a draft that visitors send from their own email app.

To roll back a visitor release, redeploy the last known good revision. The live bulletin and its backups are independent. To disconnect a failing service, clear the feed and counter variables, verify the checked-in bulletin and rebuild.
