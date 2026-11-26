import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || '.'); const port = +process.argv[3] || 4173;
const types = { '.html':'text/html; charset=utf-8', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.ico':'image/x-icon', '.xml':'application/xml', '.txt':'text/plain', '.jpg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.json':'application/json', '.pdf':'application/pdf' };
http.createServer((q, r) => {
  let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(root)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  fs.readFile(p, (e, b) => { if (e) { const nf = path.join(root, '404.html'); return fs.existsSync(nf) ? r.writeHead(404, { 'content-type': types['.html'] }).end(fs.readFileSync(nf)) : r.writeHead(404).end('404'); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }).end(b); });
}).listen(port, () => console.log('http://localhost:' + port));
