import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const port = 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
};

// CDN-friendly cache policy (mirror these rules at your edge/CDN):
//  - /assets/* are content-hashed by Vite  -> cache forever, immutable
//  - HTML, sw.js, manifest.json             -> always revalidate (so deploys roll out)
//  - everything else                        -> 1 hour
function cacheControlFor(reqPath, ext) {
  if (reqPath.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (ext === '.html' || reqPath === '/sw.js' || reqPath === '/manifest.json') return 'no-cache';
  return 'public, max-age=3600';
}

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';

  let filePath = path.join(distDir, reqPath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(distDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  // If file doesn't exist, return 404 for asset/file requests; fallback to index.html only for SPA routes
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const requestedExt = path.extname(reqPath).toLowerCase();
    if (reqPath.startsWith('/assets/') || (requestedExt && requestedExt !== '.html')) {
      res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-cache' });
      res.end('Not Found');
      return;
    }
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end(`Server Error: ${err.code}`);
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControlFor(reqPath, ext),
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(content);
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`\n✈️  Study Pilot — Adaptive Learning Platform`);
  console.log(`🚀 Production server running at: http://localhost:${port}/`);
  console.log(`📚 Pre-seeded with 4 Cambridge Textbooks & 64 Interactive Questions\n`);
});
