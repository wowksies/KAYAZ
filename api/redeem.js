import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { r6db, r6Configured, enc, cookies, clientIp, requireSameOrigin, db, sha256, normCode, signSession, readBody, send, guardConfig, rateLimit, dec } from './_lib.js';

export const config = { api: { bodyParser: { sizeLimit: '2kb' }, responseLimit: false } };

export default async function handler(req, res) {
  if (req.query && Object.hasOwn(req.query, 'launcher')) return launcher(req, res);
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (guardConfig(res)) return;
  if (!rateLimit(req, res, 'redeem', 10, 600000)) return;
  const { code, device } = await readBody(req);
  const raw = String(code || '');
  if (raw.length > 64) return send(res, 400, { error: 'bad request' });
  const c = normCode(raw);
  const dev = String(device || '').slice(0, 64);
  if (c.length < 6 || !dev) return send(res, 400, { error: 'bad request' });
  const h = sha256(c);
  let rec;
  try { rec = await db.get('codes/' + h); } catch (e) { return send(res, 500, { error: 'server error' }); }
  if (!rec || rec.revoked) return send(res, 403, { error: 'invalid code' });
  if (rec.device && rec.device !== dev) return send(res, 403, { error: 'code already used on another device' });
  if (!rec.device) {
    try { await db.patch('codes/' + h, { device: dev, usedAt: Date.now() }); }
    catch (e) { return send(res, 500, { error: 'server error' }); }
  }
  return send(res, 200, { token: signSession({ t: 'u', d: dev, c: h }, 60), label: rec.label ? dec(rec.label) : null });
}

// Keep launcher delivery on an existing function; no public asset URL is issued.
const DOWNLOAD_COOKIE = '__Secure-kz_launcher';
const GRANT_MS = 2 * 60 * 1000;
const MAX_EXE_BYTES = 64 * 1024 * 1024;

function launcherSettings() {
  const token = process.env.LAUNCHER_GITHUB_TOKEN;
  const repo = process.env.LAUNCHER_GITHUB_REPO || 'wowksies/kayazlauncher';
  const tag = process.env.LAUNCHER_RELEASE_TAG || 'launcher';
  const asset = process.env.LAUNCHER_ASSET_NAME || 'KAYAZ.exe';
  if (!token || (process.env.SESSION_SECRET || '').length < 32 || !r6Configured() ||
      !/^[\w.-]+\/[\w.-]+$/.test(repo) || !tag || tag.length > 128 ||
      !/^[\w .-]+\.exe$/i.test(asset)) return null;
  return { token, repo, tag, asset };
}

function activeLauncherKey(rec) {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return false;
  if (rec.disabled === true || rec.disabled === 'true' || rec.active === false ||
      rec.active === 'false' || rec.revoked || rec.banned) return false;
  const expires = rec.expires_at;
  if (expires === undefined || expires === null || expires === '') return true;
  const seconds = Number(expires);
  return Number.isFinite(seconds) && seconds >= 0 && (seconds === 0 || seconds > Date.now() / 1000);
}

async function notBanned(rec) {
  if (!rec.hwid) return true;
  const hwid = String(rec.hwid).toLowerCase();
  if (!/^[a-f0-9]{32,96}$/.test(hwid)) return false;
  return !await r6db.get('bans/' + hwid);
}

function downloadCookie(res, value, seconds) {
  res.setHeader('Set-Cookie', `${DOWNLOAD_COOKIE}=${value}; Path=/api/redeem; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`);
}

async function githubFetch(settings, path, accept) {
  return fetch('https://api.github.com/repos/' + settings.repo + path, {
    headers: { Authorization: 'Bearer ' + settings.token, Accept: accept,
      'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'KAYAZ-launcher-delivery' },
    redirect: 'manual', signal: AbortSignal.timeout(15000)
  });
}

async function releaseAsset(settings) {
  const repository = await githubFetch(settings, '', 'application/vnd.github+json');
  if (!repository.ok || (await repository.json()).private !== true) throw new Error('private repository required');
  const response = await githubFetch(settings, '/releases/tags/' + encodeURIComponent(settings.tag), 'application/vnd.github+json');
  if (!response.ok) throw new Error('release unavailable');
  const release = await response.json();
  if (release.draft || release.prerelease) throw new Error('unpublished release');
  const asset = (release.assets || []).find(a => a.name === settings.asset);
  if (!asset || !Number.isSafeInteger(asset.id) || asset.id <= 0 || asset.state !== 'uploaded' ||
      !Number.isSafeInteger(asset.size) || asset.size <= 0 || asset.size > MAX_EXE_BYTES)
    throw new Error('asset unavailable');
  return asset;
}

async function assetBody(settings, id) {
  let response = await githubFetch(settings, '/releases/assets/' + id, 'application/octet-stream');
  if (response.status === 302) {
    const url = new URL(response.headers.get('location'));
    if (url.protocol !== 'https:' || url.hostname !== 'release-assets.githubusercontent.com' ||
        url.port || url.username || url.password) throw new Error('invalid asset location');
    // Never forward the GitHub credential to storage, or a redirect to the browser.
    response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(55000) });
  }
  if (response.status !== 200 || !response.body ||
      !/^(application\/octet-stream|application\/x-msdownload|application\/vnd\.microsoft\.portable-executable)(;|$)/i.test(response.headers.get('content-type') || ''))
    throw new Error('asset unavailable');
  return response;
}

async function launcher(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { error: 'method' }); }
  // Origin plus JSON prevents cross-site forms; credentials alone cannot initiate a download.
  if (!req.headers?.origin || !requireSameOrigin(req, res)) {
    if (!req.headers?.origin) return send(res, 403, { error: 'bad origin' });
    return;
  }
  if (req.headers.origin !== 'https://' + req.headers.host)
    return send(res, 403, { error: 'bad origin' });
  if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    return send(res, 403, { error: 'bad origin' });
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''))
    return send(res, 415, { error: 'JSON required' });
  if (Number(req.headers['content-length']) > 2048) return send(res, 413, { error: 'request too large' });
  if (!['authorize', 'download'].includes(req.query.launcher)) return send(res, 400, { error: 'bad request' });
  const settings = launcherSettings();
  if (!settings) return send(res, 503, { error: 'download unavailable' });
  if (!rateLimit(req, res, 'launcher', 20, 600000)) return;
  try {
    // Persistent across function instances; fail closed if Firebase is unavailable.
    const bucket = await r6db.transaction('authfail/launcher/' + sha256(clientIp(req)), old => {
      const fresh = old && Date.now() - old.at < 600000;
      if (fresh && old.count >= 20) return undefined;
      return { at: fresh ? old.at : Date.now(), count: fresh ? old.count + 1 : 1 };
    });
    if (!bucket) { res.setHeader('Retry-After', '600'); return send(res, 429, { error: 'too many requests, try later' }); }
    if (req.query.launcher === 'authorize') {
      const body = await readBody(req, 2048);
      if (typeof body.key !== 'string' || body.key.length > 64)
        return send(res, 400, { error: 'enter a valid R6 key' });
      const key = body.key.trim().toUpperCase();
      if (!/^[A-Z0-9-]{6,64}$/.test(key)) return send(res, 400, { error: 'enter a valid R6 key' });
      const h = sha256(key);
      const rec = await r6db.get('keys/' + h);
      if (!activeLauncherKey(rec) || !await notBanned(rec)) return send(res, 403, { error: 'key unavailable' });
      const asset = await releaseAsset(settings);
      const id = String(asset.id);
      const ticket = crypto.randomBytes(32).toString('base64url');
      const exp = Date.now() + GRANT_MS;
      const version = rec.auth_version ?? 0;
      const claimed = await r6db.transaction('keys/' + h, current => {
        if (!activeLauncherKey(current) || (current.auth_version ?? 0) !== version || current.hwid !== rec.hwid ||
            current.launcher_downloads?.[id]?.consumedAt) return undefined;
        return { ...current, launcher_downloads: { ...current.launcher_downloads,
          [id]: { ticket: sha256(ticket), exp, version, repo: settings.repo, size: asset.size } } };
      });
      if (!claimed) return send(res, 409, { error: 'download already claimed or key changed' });
      downloadCookie(res, enc(JSON.stringify({ kind: 'launcher', h, id, ticket, exp })), GRANT_MS / 1000);
      return send(res, 200, { ok: true, expiresIn: GRANT_MS / 1000 });
    }

    const sealed = cookies(req)[DOWNLOAD_COOKIE];
    let grant;
    try { if (sealed?.startsWith('kz1.')) grant = JSON.parse(dec(sealed)); } catch {}
    if (!grant || grant.kind !== 'launcher' || !/^[a-f0-9]{64}$/.test(grant.h) ||
        !/^[1-9][0-9]{0,15}$/.test(grant.id) || !/^[\w-]{43}$/.test(grant.ticket) ||
        !Number.isFinite(grant.exp) || grant.exp <= Date.now())
      return send(res, 403, { error: 'verify your R6 key again' });
    const rec = await r6db.get('keys/' + grant.h);
    const matches = current => {
      const d = current?.launcher_downloads?.[grant.id];
      return activeLauncherKey(current) && d && !d.consumedAt && d.exp === grant.exp && d.exp > Date.now() &&
        d.ticket === sha256(grant.ticket) && d.repo === settings.repo && d.version === (current.auth_version ?? 0);
    };
    if (!matches(rec) || !await notBanned(rec)) return send(res, 403, { error: 'download unavailable or already used' });
    const upstream = await assetBody(settings, grant.id);
    const size = rec.launcher_downloads[grant.id].size;
    const length = upstream.headers.get('content-length');
    if (length && Number(length) !== size) { await upstream.body.cancel(); throw new Error('asset size changed'); }
    let claimed;
    try {
      claimed = await r6db.transaction('keys/' + grant.h, current => {
        if (!matches(current) || current.hwid !== rec.hwid) return undefined;
        return { ...current, launcher_downloads: { ...current.launcher_downloads,
          [grant.id]: { ...current.launcher_downloads[grant.id], ticket: null, consumedAt: Date.now() } } };
      });
    } catch (e) { await upstream.body.cancel(); throw e; }
    if (!claimed) { await upstream.body.cancel(); return send(res, 409, { error: 'download already claimed or key changed' }); }
    // Consume before streaming: concurrent requests and interrupted transfers cannot replay this grant.
    downloadCookie(res, '', 0);
    res.status(200);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="KAYAZ.exe"');
    res.setHeader('Content-Length', String(size));
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch (e) {
    // Never return upstream messages, URLs, credentials, or database records.
    if (res.headersSent) { res.destroy(); return; }
    return send(res, 503, { error: 'download unavailable, try later' });
  }
}
