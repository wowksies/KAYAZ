# Protected launcher delivery

The launcher page no longer contains a permanent release URL. It submits an R6 key to `POST /api/redeem?launcher=authorize`; `POST /api/redeem?launcher=download` then streams the private release asset. Existing site-key redemption continues on `/api/redeem` without the launcher query.

## Vercel configuration

Add these **server-only** environment variables in the appropriate Vercel environments, then redeploy. Never use public-prefixed variables or put values into source, browser code, logs, or chat.

| Variable | Requirement |
| --- | --- |
| `LAUNCHER_GITHUB_TOKEN` | Fine-grained PAT scoped only to the private launcher repository, Contents read-only and required Metadata read-only. Choose an expiration and rotate it. Organization approval may be required. |
| `SESSION_SECRET` | Existing strong random secret, at least 32 characters. Keep stable across instances. |
| `R6_FIREBASE_URL` | Existing R6 Realtime Database URL. Existing case-insensitive R6 variable aliases remain supported. |
| `R6_FIREBASE_SECRET` | Existing R6 server credential. Never a browser credential. |
| `LAUNCHER_GITHUB_REPO` | Optional; defaults to `wowksies/kayazlauncher`. |
| `LAUNCHER_RELEASE_TAG` | Optional; defaults to `launcher`. |
| `LAUNCHER_ASSET_NAME` | Optional; defaults to `KAYAZ.exe`. |

The repository must be **private**. The server verifies this and refuses public repositories. Remove any public copies or public download mirrors separately; this code cannot revoke files already downloaded. The chosen release must be published (not draft/prerelease), with the exact asset name and an uploaded asset no larger than 64 MiB. GitHub API calls use `api.github.com`; asset delivery follows only HTTPS `release-assets.githubusercontent.com` redirects, without forwarding the PAT to storage. Cloud environments with restricted networking need these destinations allowed for live integration testing; no live integration is required by the mocked tests.

Verify the Vercel deployment supports streaming a file of the actual EXE size within its function duration limits. The existing page described a file around 6.7 MB, which exceeds the usual buffered 4.5 MB function-response limit: this implementation streams rather than buffering on the server. `responseLimit: false` is not a platform limit override. Test an authorized transfer on the deployed environment before rollout.

## Authorization and one-use behavior

- The server hashes the supplied R6 key and checks `keys/<sha256(key)>` in the R6 database. It rejects missing, disabled, revoked, banned, malformed-expiry and expired records, including HWID bans. Website-only keys do not grant access. It does not bind or reset the native client's HWID.
- It issues an AES-GCM encrypted, two-minute, `Secure; HttpOnly; SameSite=Strict` cookie scoped to `/api/redeem`. The cookie contains a cryptographically random grant. Firebase stores only its hash, expiry and associated asset under the key record's `launcher_downloads/<asset ID>`.
- Download authorization is checked again, including `auth_version` and current key status. Firebase ETag compare-and-set consumes the grant **before streaming**. Only one racing request can win, across separate serverless instances. Reauthorizing invalidates earlier unused grants.
- A key may download each **GitHub release asset ID once**. Updating/replacing the release asset creates a new ID and allows a new download; changing the tag alone does not reset an existing claim. Claims for earlier assets remain recorded.
- If upstream retrieval fails before the claim, the grant remains usable until expiry. Once delivery starts, interrupted transfers remain consumed. There is deliberately no public reset endpoint. Support can review and remove only the relevant `launcher_downloads/<asset ID>` entry on that key in the server-side R6 database to authorize a replacement. Do not delete the whole key or reset its HWID. Normal key resets/revocations do not erase download claims.
- Exact HTTPS Origin, Fetch Metadata, POST-only operations, a small JSON body limit and both in-memory and persistent per-IP throttling protect the flow. Apply Vercel firewall limits as well for volumetric abuse. Persistent throttle records under `authfail/launcher` can be pruned administratively after their ten-minute window; no raw IPs or plaintext keys are stored there.
- No GitHub token, Firebase secret, GitHub asset URL, or upstream error body is returned to the browser. The browser does necessarily see its own submitted R6 key and opaque cookie in developer tools, and receives the executable bytes. All production traffic must use HTTPS. Authorized users can still copy a saved executable; the native launcher must independently enforce its license at runtime.

## Browser and deployment protections

The launcher loads only first-party JavaScript. External checkout JavaScript was replaced by a link back to plans on the home page. All script/style code was moved to local assets to allow a CSP without unsafe-inline scripts. Launcher CSP blocks framing, foreign scripts, foreign fetches, objects and base URL injection. User-facing API errors are inserted with `textContent`. No key is stored in localStorage or sessionStorage.

The existing Firebase rules deny all direct client reads/writes. Deploy and verify equivalent rules on the actual R6 database; a rules file in Git alone does not enforce production rules. Database URLs are not passwords; data access must be denied independently of hiding configuration. These changes do not encrypt or make public HTML/JS impossible to save, and are not a comprehensive audit of every site route.

`.vercelignore` excludes local environment files, service-account files, session logs and development scripts. The development preview now rejects hidden files, source/configuration paths and logs, handles malformed URLs without crashing, and fails closed for redemption/downloads rather than presenting a fake successful authentication. It is still a static preview, not a Vercel emulator.

## Validation

From the repository root:

```sh
npm test
```

The launcher suite uses an in-memory Firebase implementation with ETag conflicts and mocked GitHub responses/fixture bytes. It exercises key rejection, grants, cookie flags, origin/method checks, single use, concurrent requests, revocation races, private-repository checks, redirect restrictions and durable rate limiting. No production key or release is consumed by these tests.

Live acceptance remains pending until the server token is configured: deploy to an HTTPS Vercel preview, authorize using a dedicated test R6 key, save the actual EXE once, confirm it matches the intended release artifact, and verify another download with that same key is rejected. Inspect browser network responses for the absence of GitHub/Firebase credentials and redirects. Use a disposable test key because a started transfer is recorded as consumed.

Local headless Chromium checks were also run at 1280×900 and 390×844 with fixture API responses and the deployed launcher CSP: invalid-key errors remain text, successful verification reveals the button, two immediate clicks issue one transfer, downloaded fixture bytes match, and reload hides the button. These are browser behavior checks, not live service acceptance.
