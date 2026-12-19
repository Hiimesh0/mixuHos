const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow = null;
let djangoProcess = null;
let staticServer = null;
let startedBackendHere = false;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function startStaticDistServer(distDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safeRel = path.normalize(urlPath === '/' ? 'index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(distDir, safeRel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      staticServer = server;
      resolve(server.address().port);
    });
  });
}

const BACKEND_HOST = '127.0.0.1';
const BACKEND_PORT = 8000;
const BACKEND_CHECK_URL = `http://${BACKEND_HOST}:${BACKEND_PORT}/api/patients/`;

function checkBackendAlive() {
  return new Promise((resolve) => {
    const req = http.get(BACKEND_CHECK_URL, { timeout: 1500 }, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

function resolveBackendDir() {
  const candidates = [
    path.join(process.resourcesPath, 'backend'),
    path.resolve(__dirname, '../../backend'),
    path.resolve(__dirname, '../backend'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'manage.py'))) {
      return dir;
    }
  }
  return null;
}

async function ensureBackendRunning() {
  if (await checkBackendAlive()) {
    return true;
  }

  const backendDir = resolveBackendDir();
  if (!backendDir) {
    return false;
  }

  djangoProcess = spawn(
    'python',
    ['manage.py', 'runserver', `${BACKEND_HOST}:${BACKEND_PORT}`, '--noreload'],
    {
      cwd: backendDir,
      windowsHide: true,
      stdio: 'ignore',
    }
  );
  startedBackendHere = true;

  djangoProcess.on('exit', () => {
    djangoProcess = null;
  });

  // Poll up to 12 seconds for Django to become ready
  for (let i = 0; i < 24; i++) {
    if (await checkBackendAlive()) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function stopOwnedBackend() {
  if (startedBackendHere && djangoProcess && !djangoProcess.killed) {
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(djangoProcess.pid), '/f', '/t'], {
          windowsHide: true,
          stdio: 'ignore',
        });
      } else {
        djangoProcess.kill('SIGTERM');
      }
    } catch {
      // Ignore cleanup errors
    }
    djangoProcess = null;
  }
}

async function createMainWindow() {
  const distIcon = path.join(__dirname, '../dist/favicon.ico');
  const pubIcon = path.join(__dirname, '../public/favicon.ico');
  const iconPath = fs.existsSync(distIcon) ? distIcon : (fs.existsSync(pubIcon) ? pubIcon : undefined);

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: 'Mixu Hospital',
    icon: iconPath,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    const distDir = path.join(__dirname, '../dist');
    const port = await startStaticDistServer(distDir);
    mainWindow.loadURL(`http://127.0.0.1:${port}/`);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Enforce single instance so launching repeatedly focuses existing window & avoids duplicate backends
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      await session.defaultSession.clearCache();
    } catch {
      // Ignore cache clear errors
    }
    await ensureBackendRunning();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    stopOwnedBackend();
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('will-quit', () => {
    if (staticServer) {
      try { staticServer.close(); } catch {}
      staticServer = null;
    }
    stopOwnedBackend();
  });
}
