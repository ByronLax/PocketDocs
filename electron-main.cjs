'use strict';

const { app, BrowserWindow, shell } = require('electron');
if (process.platform === 'linux') app.commandLine.appendSwitch('no-sandbox');
const http = require('http');
const fs = require('fs');
const path = require('path');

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

function startLocalServer(rootDir) {
 return new Promise((resolve, reject) => {
  server = http.createServer((req, res) => {
   const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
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
     'Cache-Control': 'no-cache'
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
