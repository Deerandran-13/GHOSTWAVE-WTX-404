import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const port = Number(process.env.PORT) || 4173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const VALID_SPA_ROUTES = new Set(['/', '/archive', '/archive/']);

function sendFile(res, filePath, statusCode) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = filePath.includes(`${path.sep}assets${path.sep}`)
    ? 'public, max-age=31536000, immutable'
    : 'no-cache';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }
    res.writeHead(statusCode, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname = '/';
  try {
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    pathname = reqUrl.pathname;
  }

  if (VALID_SPA_ROUTES.has(pathname)) {
    return sendFile(res, path.join(distDir, 'index.html'), 200);
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.join(distDir, safePath);

  if (
    candidate.startsWith(distDir) &&
    pathname !== '/404.html' &&
    fs.existsSync(candidate) &&
    fs.statSync(candidate).isFile()
  ) {
    return sendFile(res, candidate, 200);
  }

  // Every unknown route returns an actual HTTP 404 with the custom 404 document
  return sendFile(res, path.join(distDir, '404.html'), 404);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`THE LAST TRANSMISSION server listening on http://localhost:${port}`);
});
