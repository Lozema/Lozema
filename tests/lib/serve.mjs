import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

/** Serves one folder on this machine only, plus pages held in memory (`pages`: path to HTML). */
export const serve = root =>
  new Promise(resolve => {
    const pages = new Map();
    const server = http.createServer((request, response) => {
      const url = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const page = pages.get(url);
      if (page) return response.writeHead(200, { 'content-type': TYPES['.html'] }).end(page);
      const file = path.join(root, url);
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return response.writeHead(404).end();
      return response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}`, pages, close: () => server.close() }));
  });
