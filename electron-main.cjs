'use strict';

const { app, BrowserWindow, shell, dialog } = require('electron');
if (process.platform === 'linux') app.commandLine.appendSwitch('no-sandbox');
const http = require('http');
const https = require('https');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const GITHUB_REPO = 'ByronLax/PocketDocs';

const MIME = {
 '.html': 'text/html; charset=utf-8',
 '.js': 'application/javascript; charset=utf-8',
 '.mjs': 'application/javascript; charset=utf-8',
 '.css': 'text/css; charset=utf-8',
 '.json': 'application/json; charset=utf-8',
 '.webmanifest': 'application/manifest+json; charset=utf-8',
 '.wasm': 'application/wasm',
 '.png': 'image/png',
 '.jpg': 'image/jpeg',
 '.jpeg': 'image/jpeg',
 '.webp': 'image/webp',
 '.svg': 'image/svg+xml',
 '.ico': 'image/x-icon',
 '.gz': 'application/octet-stream'
};

let server = null;
let mainWin = null;

function cmpSemver(a, b) {
 const pa = String(a || '0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
 const pb = String(b || '0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
 for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
  const diff = (pa[i] || 0) - (pb[i] || 0);
  if (diff !== 0) return diff;
 }
 return 0;
}

function httpsGetJson(url) {
 return new Promise((resolve, reject) => {
  const req = https.get(url, { headers: { 'User-Agent': 'PocketDocs-App', 'Accept': 'application/vnd.github+json' } }, res => {
   if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
    res.resume();
    return httpsGetJson(res.headers.location).then(resolve, reject);
   }
   let data = '';
   res.setEncoding('utf8');
   res.on('data', c => { data += c; });
   res.on('end', () => {
    if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode));
    try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
   });
  });
  req.on('error', reject);
  req.setTimeout(15000, () => { req.destroy(new Error('Request timed out')); });
 });
}

function downloadFileFollow(url, destPath) {
 return new Promise((resolve, reject) => {
  const get = targetUrl => {
   const mod = targetUrl.startsWith('https:') ? https : http;
   const req = mod.get(targetUrl, { headers: { 'User-Agent': 'PocketDocs-App' } }, res => {
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
     res.resume();
     return get(res.headers.location);
    }
    if (res.statusCode !== 200) {
     res.resume();
     return reject(new Error('Download failed (HTTP ' + res.statusCode + ')'));
    }
    const out = fs.createWriteStream(destPath);
    res.pipe(out);
    out.on('finish', () => out.close(() => resolve(destPath)));
    out.on('error', err => { try { fs.unlinkSync(destPath); } catch (_) {} reject(err); });
   });
   req.on('error', reject);
  };
  get(url);
 });
}

function pickPlatformAsset(assets) {
 const list = Array.isArray(assets) ? assets : [];
 if (process.platform === 'win32') {
  return list.find(a => /\.exe$/i.test(a.name || '')) || null;
 }
 if (process.platform === 'linux') {
  return list.find(a => /\.AppImage$/i.test(a.name || '')) || list.find(a => /\.deb$/i.test(a.name || '')) || null;
 }
 if (process.platform === 'darwin') {
  return list.find(a => /\.dmg$/i.test(a.name || '')) || null;
 }
 return null;
}

function readJsonBody(req) {
 return new Promise((resolve, reject) => {
  let raw = '';
  req.on('data', c => { raw += c; if (raw.length > 65536) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch (e) { reject(e); } });
  req.on('error', reject);
 });
}

function startLocalServer(rootDir) {
 return new Promise((resolve, reject) => {
  server = http.createServer(async (req, res) => {
   const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

   // Native Desktop Updater API
   if (urlPath === '/__app_api/check-update') {
    try {
     const rel = await httpsGetJson(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`);
     const currentVersion = app.getVersion() || '1.0.0';
     const latestTag = String(rel.tag_name || '').trim();
     const latestVersion = latestTag.replace(/^v/i, '');
     const asset = pickPlatformAsset(rel.assets);
     const hasUpdate = latestVersion ? cmpSemver(latestVersion, currentVersion) > 0 : false;
     res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
     res.end(JSON.stringify({
      ok: true,
      platform: process.platform,
      currentVersion,
      latestVersion,
      latestTag,
      hasUpdate,
      assetName: asset ? asset.name : '',
      downloadUrl: asset ? asset.browser_download_url : (rel.html_url || ''),
      releaseUrl: rel.html_url || `https://github.com/${GITHUB_REPO}/releases/latest`
     }));
    } catch (err) {
     res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
     res.end(JSON.stringify({ ok: false, error: err.message || 'Could not reach GitHub Releases.' }));
    }
    return;
   }

   if (urlPath === '/__app_api/download-install' && req.method === 'POST') {
    try {
     const body = await readJsonBody(req);
     const dlUrl = String(body.downloadUrl || '');
     const safeName = String(body.assetName || 'pocketdocs-update').replace(/[^a-z0-9._-]+/gi, '-');
     if (!/^https:\/\/github\.com\//i.test(dlUrl) && !/^https:\/\/objects\.githubusercontent\.com\//i.test(dlUrl)) {
      throw new Error('Invalid update download URL.');
     }
     const destDir = app.getPath('downloads') || os.tmpdir();
     const destPath = path.join(destDir, safeName);
     await downloadFileFollow(dlUrl, destPath);
     if (process.platform === 'linux') {
      try { fs.chmodSync(destPath, 0o755); } catch (_) {}
     }
     let launched = false;
     if (process.platform === 'win32' && /\.exe$/i.test(safeName)) {
      const errMsg = await shell.openPath(destPath);
      launched = !errMsg;
      if (launched) setTimeout(() => app.quit(), 900);
     } else if (process.platform === 'linux' && /\.AppImage$/i.test(safeName)) {
      try {
       const child = spawn(destPath, [], { detached: true, stdio: 'ignore' });
       child.unref();
       launched = true;
       setTimeout(() => app.quit(), 900);
      } catch (_) {
       shell.showItemInFolder(destPath);
      }
     } else {
      shell.showItemInFolder(destPath);
     }
     res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
     res.end(JSON.stringify({ ok: true, path: destPath, launched }));
    } catch (err) {
     res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
     res.end(JSON.stringify({ ok: false, error: err.message || 'Update download failed.' }));
    }
    return;
   }

   if (urlPath === '/__app_api/save-file' && req.method === 'POST') {
    const tmpPath = path.join(os.tmpdir(), 'pocketdocs-save-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.tmp');
    try {
     const qStr = (req.url || '').split('?')[1] || '';
     const params = new URLSearchParams(qStr);
     const rawName = String(params.get('name') || 'document.pdf').replace(/^.*[\\/]/, '');
     const safeName = rawName.replace(/[\x00-\x1f:*?"<>|]+/g, '-').replace(/^-+|-+$/g, '') || 'document.pdf';
     await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(tmpPath);
      req.pipe(ws);
      ws.on('finish', () => ws.close(resolve));
      ws.on('error', reject);
      req.on('error', reject);
     });
     const defDir = app.getPath('downloads') || os.homedir();
     const ext = path.extname(safeName).replace(/^\./, '').toLowerCase();
     const filters = ext ? [{ name: ext.toUpperCase() + ' File', extensions: [ext] }, { name: 'All Files', extensions: ['*'] }] : [{ name: 'All Files', extensions: ['*'] }];
     const picked = await dialog.showSaveDialog(mainWin, {
      title: 'Save Document',
      defaultPath: path.join(defDir, safeName),
      filters
     });
     if (picked.canceled || !picked.filePath) {
      try { fs.unlinkSync(tmpPath); } catch (_) {}
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: true, canceled: true }));
      return;
     }
     try {
      fs.renameSync(tmpPath, picked.filePath);
     } catch (_) {
      fs.copyFileSync(tmpPath, picked.filePath);
      try { fs.unlinkSync(tmpPath); } catch (_e) {}
     }
     res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
     res.end(JSON.stringify({ ok: true, saved: true, path: picked.filePath, filename: path.basename(picked.filePath) }));
    } catch (err) {
     try { fs.unlinkSync(tmpPath); } catch (_) {}
     res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
     res.end(JSON.stringify({ ok: false, error: err.message || 'Could not save file.' }));
    }
    return;
   }

   const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
   const safePath = path.normalize(path.join(rootDir, rel));
   if (!safePath.startsWith(rootDir)) {
    res.writeHead(403); res.end('Forbidden'); return;
   }
   fs.readFile(safePath, (err, data) => {
    if (err) {
     res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
     'Content-Type': MIME[ext] || 'application/octet-stream',
     'Cache-Control': 'no-cache',
     'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
   });
  });
  server.on('error', reject);
  server.listen(0, '127.0.0.1', () => {
   const addr = server.address();
   resolve(`http://127.0.0.1:${addr.port}/`);
  });
 });
}

async function createWindow() {
 const rootDir = __dirname;
 const baseUrl = await startLocalServer(rootDir);
 mainWin = new BrowserWindow({
  width: 1280,
  height: 840,
  minWidth: 420,
  minHeight: 600,
  title: 'PocketDocs',
  icon: path.join(rootDir, 'icon-512.png'),
  backgroundColor: '#0f172a',
  autoHideMenuBar: true,
  webPreferences: {
   contextIsolation: true,
   nodeIntegration: false,
   sandbox: false
  }
 });
 mainWin.setMenuBarVisibility(false);
 const ses = mainWin.webContents.session;
 ses.setPermissionCheckHandler((_wc, perm) => perm === 'usb' || perm === 'media' || perm === 'clipboard-read');
 ses.setDevicePermissionHandler((details) => details && details.deviceType === 'usb');
 ses.on('select-usb-device', (event, details, callback) => {
  event.preventDefault();
  const list = (details && details.deviceList) || [];
  if (list.length > 0) callback(list[0].deviceId);
  else callback();
 });
 ses.on('will-download', (_event, item) => {
  try {
   const defDir = app.getPath('downloads') || os.homedir();
   const fname = String(item.getFilename() || 'document.pdf').replace(/^.*[\\/]/, '').replace(/[\x00-\x1f:*?"<>|]+/g, '-') || 'document.pdf';
   item.setSaveDialogOptions({
    title: 'Save Document',
    defaultPath: path.join(defDir, fname)
   });
  } catch (_) {}
 });
 mainWin.webContents.setWindowOpenHandler(({ url }) => {
  if (/^https?:\/\//i.test(url) && !url.startsWith(baseUrl)) {
   shell.openExternal(url);
   return { action: 'deny' };
  }
  return { action: 'allow' };
 });
 await mainWin.loadURL(baseUrl + '?app=1');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
 if (server) { try { server.close(); } catch (_) {} }
 if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
 if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
