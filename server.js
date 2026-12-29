import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

let htmlCache = { mtimeMs: 0, raw: null, gz: null };
const getIndexPayload = () => {
  const indexPath = path.join(__dirname, 'index.html');
  const st = fs.statSync(indexPath);
  if (htmlCache.raw && htmlCache.mtimeMs === st.mtimeMs) return htmlCache;
  const raw = fs.readFileSync(indexPath);
  const gz = zlib.gzipSync(raw, { level: 6 });
  htmlCache = { mtimeMs: st.mtimeMs, raw, gz };
  return htmlCache;
};
const sendIndexHtml = (req, res) => {
  const { raw, gz } = getIndexPayload();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Vary', 'Accept-Encoding');
  if (/\bgzip\b/i.test(req.headers['accept-encoding'] || '')) {
    res.setHeader('Content-Encoding', 'gzip');
    return res.send(gz);
  }
  return res.send(raw);
};

app.use((req, res, next) => {
  if (/^\/(server\.js|package(-lock)?\.json)$/i.test(req.path)) {
    return res.status(404).end();
  }
  if (req.method === 'GET' && (req.path === '/' || req.path === '/index.html')) {
    return sendIndexHtml(req, res);
  }
  next();
});

app.use(
  express.static(__dirname, {
    extensions: ['html'],
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.webmanifest')) {
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
      } else if (filePath.endsWith('.wasm')) {
        res.setHeader('Content-Type', 'application/wasm');
      } else if (filePath.endsWith('.mjs')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      } else if (filePath.endsWith('.traineddata.gz')) {
        res.setHeader('Content-Type', 'application/octet-stream');
        res.removeHeader('Content-Encoding');
      } else if (filePath.endsWith('sw.js') || filePath.endsWith('downloads.js') || filePath.endsWith('converter-engine.js') || filePath.endsWith('usb-print.js') || filePath.endsWith('tool-bridge.js') || filePath.endsWith('vector-pathfinder.js') || filePath.endsWith('vector-studio.js') || filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
    },
  })
);

app.get('/', sendIndexHtml);

app.listen(PORT, HOST, () => {
  console.log(`PocketDocs server running at http://${HOST}:${PORT}`);
});
