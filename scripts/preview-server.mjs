   
                                                  
                                                                              
                                                                             
  
                                                               
   
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const port = Number(process.argv[2]) || 8103;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4'
};

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); res.end('Bad request'); return; }
  // Development preview must not publish credentials, Git metadata or session logs.
  const parts = pathname.split('/');
  if (parts.some(p => p.startsWith('.')) ||
      /^\/(logs|scripts|src|node_modules|local)(\/|$)/i.test(pathname) ||
      /(?:package(?:-lock)?\.json|firebase\.rules\.json|vercel\.json|serviceAccount[^/]*\.json)$/i.test(pathname)) {
    res.writeHead(404); res.end('Not found'); return;
  }
  if (pathname === '/api/redeem') {
    res.writeHead(503, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' });
    res.end(JSON.stringify({ error: 'Protected downloads require the deployed API.' }));
    return;
  }

  if (pathname.startsWith('/api/')) {
    res.writeHead(200, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' });
    res.end(JSON.stringify({ ok: true, mode: 'variants', shopId: null, shopUrl: 'https://kayaz.mysellauth.com', ready: false, products: [] }));
    return;
  }

  let file = path.resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  } catch {
    if (pathname === '/external/access') file += '.html';
    else if (!path.extname(file)) file = path.join(file, 'index.html');
  }

  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(port, '127.0.0.1', () => console.log(`preview: http://127.0.0.1:${port} (serving ${root})`));
