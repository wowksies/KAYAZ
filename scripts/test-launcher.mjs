import assert from 'node:assert/strict';
import { Writable } from 'node:stream';
import fs from 'node:fs';

// No real database, GitHub, key, credential, or executable is used by this suite.
Object.assign(process.env, { R6_FIREBASE_URL: 'https://r6.test', R6_FIREBASE_SECRET: 'test-db-secret',
  SESSION_SECRET: 'test-session-material-for-launcher-only', LAUNCHER_GITHUB_TOKEN: 'test-github-token' });
const { default: handler } = await import('../api/redeem.js');
const { sha256, enc } = await import('../api/_lib.js');
const state = {};
const bytes = Buffer.from('MZ-fixture-executable');
let githubCalls = 0;
let githubMode = 'ok';
let githubAsset = 123;
let rateIp = 0;
let beforeClaim;
const clone = v => structuredClone(v ?? null);
const read = path => path.split('/').reduce((v, k) => v?.[k], state) ?? null;
function write(path, value) {
  const parts = path.split('/'); let node = state;
  for (const p of parts.slice(0, -1)) node = node[p] ??= {};
  node[parts.at(-1)] = clone(value);
}
globalThis.fetch = async (input, options = {}) => {
  const url = new URL(input);
  if (url.hostname === 'r6.test') {
    const path = url.pathname.slice(1).replace(/\.json$/, '');
    const etag = '"' + sha256(JSON.stringify(read(path))) + '"';
    if (options.method === 'PUT') {
      if (beforeClaim && path.startsWith('keys/')) { const fn = beforeClaim; beforeClaim = null; fn(); }
      const currentTag = '"' + sha256(JSON.stringify(read(path))) + '"';
      if (options.headers['if-match'] !== currentTag) return new Response('conflict', { status: 412 });
      write(path, JSON.parse(options.body));
    }
    return new Response(JSON.stringify(read(path)), { headers: { etag } });
  }
  if (url.hostname === 'api.github.com') {
    githubCalls++;
    assert.equal(options.headers.Authorization, 'Bearer test-github-token');
    assert.equal(options.redirect, 'manual');
    if (githubMode === 'denied') return new Response('upstream sensitive detail', { status: 403 });
    if (url.pathname === '/repos/wowksies/kayazlauncher') return Response.json({ private: githubMode !== 'public' });
    if (url.pathname.includes('/releases/tags/')) return Response.json({
      draft: githubMode === 'draft', assets: [{ id: githubAsset, name: 'KAYAZ.exe', state: 'uploaded', size: bytes.length }]
    });
    if (githubMode === 'badredirect') return new Response(null, { status: 302, headers: { location: 'https://evil.test/file' } });
    return new Response(null, { status: 302, headers: { location: 'https://release-assets.githubusercontent.com/fixture?signed=private' } });
  }
  if (url.hostname === 'release-assets.githubusercontent.com') {
    assert.equal(options.headers, undefined, 'GitHub token must never reach storage');
    assert.equal(options.redirect, 'error');
    return new Response(bytes, { headers: { 'content-type': 'application/octet-stream', 'content-length': String(bytes.length) } });
  }
  throw new Error('unexpected network request');
};
class Reply extends Writable {
  constructor() { super(); this.statusCode = 200; this.headers = {}; this.chunks = []; this.headersSent = false; }
  status(code) { this.statusCode = code; return this; }
  setHeader(name, value) { this.headers[name.toLowerCase()] = value; }
  _write(chunk, _, done) { this.headersSent = true; this.chunks.push(Buffer.from(chunk)); done(); }
  get payload() { return Buffer.concat(this.chunks).toString(); }
}
function request(action, body = {}, extra = {}) {
  return { method: 'POST', query: { launcher: action }, body,
    headers: { host: 'kayaz.xyz', origin: 'https://kayaz.xyz', 'content-type': 'application/json',
      'sec-fetch-site': 'same-origin', 'x-real-ip': 'fixture-' + ++rateIp, ...extra.headers }, ...extra,
    // Header overrides are merged separately below by call().
  };
}
async function call(action, body = {}, extra = {}) {
  const req = request(action, body);
  Object.assign(req, extra, { headers: { ...req.headers, ...extra.headers } });
  const res = new Reply();
  await handler(req, res);
  return res;
}
function key(name, overrides = {}) {
  const raw = 'KAYAZ-' + name;
  const hash = sha256(raw);
  write('keys/' + hash, { active: true, disabled: false, hwid: '', auth_version: 0, expires_at: 0, ...overrides });
  return { raw, hash };
}
const cookie = response => response.headers['set-cookie']?.split(';')[0];
const download = c => call('download', {}, { headers: { cookie: c || '' } });
let checks = 0;
async function test(name, fn) { await fn(); checks++; console.log('PASS ' + name); }

await test('direct links, HEAD and other methods cannot download', async () => {
  for (const method of ['GET', 'HEAD', 'OPTIONS', 'DELETE']) assert.equal((await call('download', {}, { method })).statusCode, 405);
});
await test('cross-site, missing-origin, non-JSON and unknown actions rejected', async () => {
  assert.equal((await call('authorize', {}, { headers: { origin: 'https://evil.test' } })).statusCode, 403);
  assert.equal((await call('authorize', {}, { headers: { origin: '' } })).statusCode, 403);
  assert.equal((await call('authorize', {}, { headers: { origin: 'http://kayaz.xyz' } })).statusCode, 403);
  assert.equal((await call('authorize', {}, { headers: { 'sec-fetch-site': 'cross-site' } })).statusCode, 403);
  assert.equal((await call('authorize', {}, { headers: { 'content-type': 'text/plain' } })).statusCode, 415);
  assert.equal((await call('injected-action')).statusCode, 400);
});
await test('missing configuration fails closed', async () => {
  const saved = process.env.LAUNCHER_GITHUB_TOKEN; delete process.env.LAUNCHER_GITHUB_TOKEN;
  assert.equal((await call('authorize')).statusCode, 503); process.env.LAUNCHER_GITHUB_TOKEN = saved;
});
await test('invalid and injection-shaped keys fail before GitHub access', async () => {
  const before = githubCalls;
  for (const value of ['<script>alert(1)</script>', '../keys', 'x'.repeat(65), {}, null])
    assert.equal((await call('authorize', { key: value })).statusCode, 400);
  assert.equal((await call('authorize', { key: 'KAYAZ-UNKNOWN' })).statusCode, 403);
  assert.equal(githubCalls, before);
});
await test('expired, disabled, revoked and banned keys denied', async () => {
  for (const [i, record] of [{ expires_at: 1 }, { expires_at: 'NaN' }, { disabled: true },
    { disabled: 'true' }, { active: false }, { revoked: true }, { banned: true }].entries()) {
    const k = key('INVALID-' + i, record);
    assert.equal((await call('authorize', { key: k.raw })).statusCode, 403);
  }
  const hwid = 'a'.repeat(64); write('bans/' + hwid, { at: 1 });
  const k = key('HWID-BAN', { hwid });
  assert.equal((await call('authorize', { key: k.raw })).statusCode, 403);
});
await test('valid key receives only encrypted HttpOnly short-lived cookie', async () => {
  const k = key('COOKIE'); const r = await call('authorize', { key: k.raw });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(JSON.parse(r.payload), { ok: true, expiresIn: 120 });
  assert.match(r.headers['set-cookie'], /HttpOnly; Secure; SameSite=Strict; Max-Age=120/);
  assert.ok(!r.headers['set-cookie'].includes(k.hash));
  assert.ok(!JSON.stringify(r.headers).includes(process.env.LAUNCHER_GITHUB_TOKEN));
});
await test('missing, forged, plaintext and expired cookies denied', async () => {
  for (const value of ['', '__Secure-kz_launcher=forged', '__Secure-kz_launcher={"kind":"launcher"}',
    '__Secure-kz_launcher=' + enc(JSON.stringify({ kind: 'launcher', h: 'a'.repeat(64), id: '123', ticket: 'x'.repeat(43), exp: 1 }))])
    assert.equal((await download(value)).statusCode, 403);
});
await test('private bytes streamed without redirects, secrets or GitHub URLs', async () => {
  const k = key('DOWNLOAD'); const auth = await call('authorize', { key: k.raw });
  const r = await download(cookie(auth));
  assert.equal(r.statusCode, 200); assert.deepEqual(Buffer.concat(r.chunks), bytes);
  assert.equal(r.headers.location, undefined);
  assert.equal(r.headers['content-disposition'], 'attachment; filename="KAYAZ.exe"');
  assert.equal(r.headers['cache-control'], 'private, no-store');
  assert.match(r.headers['set-cookie'], /Max-Age=0/);
  assert.equal((await download(cookie(auth))).statusCode, 403);
  assert.equal((await call('authorize', { key: k.raw })).statusCode, 409);
});
await test('simultaneous download requests have exactly one winner', async () => {
  const k = key('CONCURRENT'); const auth = await call('authorize', { key: k.raw });
  const results = await Promise.all([download(cookie(auth)), download(cookie(auth))]);
  assert.equal(results.filter(r => r.statusCode === 200).length, 1);
  assert.ok(results.some(r => r.statusCode === 409 || r.statusCode === 403));
});
await test('reissue invalidates earlier grant without adding extra downloads', async () => {
  const k = key('REISSUE'); const first = await call('authorize', { key: k.raw });
  const second = await call('authorize', { key: k.raw });
  assert.equal((await download(cookie(first))).statusCode, 403);
  assert.equal((await download(cookie(second))).statusCode, 200);
});
await test('revocation, expiry, reset generation and ban checked again at download', async () => {
  for (const [i, patch] of [{ disabled: true }, { expires_at: 1 }, { auth_version: 1 }, { hwid: 'a'.repeat(64) }].entries()) {
    const k = key('CHANGED-' + i); const auth = await call('authorize', { key: k.raw });
    Object.assign(read('keys/' + k.hash), patch);
    assert.equal((await download(cookie(auth))).statusCode, 403);
  }
});
await test('ETag conflict cannot overwrite concurrent revocation', async () => {
  const k = key('RACE'); const auth = await call('authorize', { key: k.raw });
  beforeClaim = () => { read('keys/' + k.hash).disabled = true; };
  assert.equal((await download(cookie(auth))).statusCode, 409);
  assert.equal(read('keys/' + k.hash).disabled, true);
});
await test('upstream failures and forbidden redirect hosts do not consume grants or leak details', async () => {
  const k = key('UPSTREAM'); const auth = await call('authorize', { key: k.raw });
  for (const mode of ['denied', 'badredirect']) {
    githubMode = mode; const r = await download(cookie(auth)); assert.equal(r.statusCode, 503);
    assert.deepEqual(JSON.parse(r.payload), { error: 'download unavailable, try later' });
    assert.equal(read('keys/' + k.hash).launcher_downloads['123'].consumedAt, undefined);
  }
  githubMode = 'ok'; assert.equal((await download(cookie(auth))).statusCode, 200);
});
await test('new release asset can be downloaded once without resetting an earlier claim', async () => {
  const k = key('UPGRADE'); let auth = await call('authorize', { key: k.raw });
  assert.equal((await download(cookie(auth))).statusCode, 200);
  githubAsset = 456; auth = await call('authorize', { key: k.raw });
  assert.equal((await download(cookie(auth))).statusCode, 200);
  githubAsset = 123; assert.equal((await call('authorize', { key: k.raw })).statusCode, 409);
});
await test('persistent rate limit survives independent requests and blocks guessing', async () => {
  for (let i = 0; i < 20; i++) assert.equal((await call('authorize', { key: 'KAYAZ-NOTHERE' }, { headers: { 'x-real-ip': 'rate-fixture' } })).statusCode, 403);
  assert.equal((await call('authorize', { key: 'KAYAZ-NOTHERE' }, { headers: { 'x-real-ip': 'rate-fixture' } })).statusCode, 429);
  assert.equal(read('authfail/launcher/' + sha256('rate-fixture')).count, 20);
});
await test('launcher has no inline scripts, release links, Firebase configuration or third-party scripts', async () => {
  const html = fs.readFileSync('launcher/index.html', 'utf8');
  assert.ok(!/<script\s*>|github\.com|firebaseio|firebasedatabase|static\.sellauth/.test(html));
  assert.match(html, /id="downloadLauncher"[^>]+hidden/);
  assert.ok(!/localStorage|sessionStorage|innerHTML/.test(fs.readFileSync('assets/launcher.js', 'utf8')));
});
await test('public repositories and unpublished releases are refused', async () => {
  const k = key('PUBLIC');
  for (const mode of ['public', 'draft']) {
    githubMode = mode; assert.equal((await call('authorize', { key: k.raw })).statusCode, 503);
  }
  githubMode = 'ok';
});
await test('preexisting database throttle blocks a fresh in-memory IP bucket', async () => {
  write('authfail/launcher/' + sha256('cold-instance'), { at: Date.now(), count: 20 });
  assert.equal((await call('authorize', { key: 'KAYAZ-UNKNOWN' }, { headers: { 'x-real-ip': 'cold-instance' } })).statusCode, 429);
});
await test('oversized declared or parsed bodies are rejected', async () => {
  assert.equal((await call('authorize', {}, { headers: { 'content-length': '3000' } })).statusCode, 413);
  const before = githubCalls;
  assert.equal((await call('authorize', { key: 'KAYAZ-VALID', padding: 'x'.repeat(3000) })).statusCode, 400);
  assert.equal(githubCalls, before);
});
console.log(`${checks}/${checks} launcher security scenarios passed`);
