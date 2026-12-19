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

const OPERATIONAL_OBJECT_FILES = {
  'patients.json': { patients: [] },
  'bills.json': { bills: [] },
  'echo_reports.json': { echo_reports: [] },
};

const OPERATIONAL_ARRAY_FILES = [
  'admissions.json',
  'patient_visits.json',
  'deposits.json',
  'discharges.json',
  'investigations.json',
  'certificates.json',
  'dr_visits_procedures.json',
  'ot_entries.json',
  'audit_logs.json',
  'demo_requests.json',
  'users.json',
  'doctors.json',
  'contacts.json',
];

const CONFIG_FILES = [
  'roles.json',
  'departments.json',
  'room_types.json',
  'beds.json',
  'charge_master.json',
  'opd_charges.json',
  'opd_profiles.json',
  'visiting_types.json',
  'visit_procedure_headers.json',
  'operation_groups.json',
  'medicines.json',
  'prescription_templates.json',
  'report_templates.json',
  'advices.json',
  'short_forms.json',
  'insurance_companies.json',
];

function ensurePersistentDataDir(defaultConfigDir) {
  const dataDir = path.join(app.getPath('userData'), 'data');
  const markerFile = path.join(dataDir, '.mixu_initialized');

  if (fs.existsSync(markerFile)) {
    // Existing installation / update: preserve all existing hospital data
    return dataDir;
  }

  fs.mkdirSync(dataDir, { recursive: true });

  // 1. Initialize empty operational collections
  for (const [name, emptyObj] of Object.entries(OPERATIONAL_OBJECT_FILES)) {
    const target = path.join(dataDir, name);
    if (!fs.existsSync(target)) {
      fs.writeFileSync(target, JSON.stringify(emptyObj, null, 2), 'utf-8');
    }
  }
  for (const name of OPERATIONAL_ARRAY_FILES) {
    const target = path.join(dataDir, name);
    if (!fs.existsSync(target)) {
      fs.writeFileSync(target, '[]', 'utf-8');
    }
  }

  // 2. Copy required system configuration defaults
  for (const name of CONFIG_FILES) {
    const target = path.join(dataDir, name);
    if (!fs.existsSync(target)) {
      const src = defaultConfigDir ? path.join(defaultConfigDir, name) : null;
      if (src && fs.existsSync(src)) {
        fs.copyFileSync(src, target);
      } else {
        fs.writeFileSync(target, '[]', 'utf-8');
      }
    }
  }

  fs.writeFileSync(
    markerFile,
    JSON.stringify({ initializedAt: new Date().toISOString(), version: app.getVersion() }, null, 2),
    'utf-8'
  );
  return dataDir;
}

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

function resolveBackendLaunch() {
  const packagedExe = path.join(process.resourcesPath, 'backend', 'mixu-backend.exe');
  if (fs.existsSync(packagedExe)) {
    return {
      command: packagedExe,
      args: ['runserver', `${BACKEND_HOST}:${BACKEND_PORT}`, '--noreload'],
      cwd: path.dirname(packagedExe),
      defaultConfigDir: path.join(process.resourcesPath, 'default-config'),
    };
  }

  const devCandidates = [
    path.resolve(__dirname, '../../backend'),
    path.resolve(__dirname, '../backend'),
  ];
  for (const dir of devCandidates) {
    if (fs.existsSync(path.join(dir, 'manage.py'))) {
      return {
        command: 'python',
        args: ['manage.py', 'runserver', `${BACKEND_HOST}:${BACKEND_PORT}`, '--noreload'],
        cwd: dir,
        defaultConfigDir: path.join(dir, 'data'),
      };
    }
  }
  return null;
}

async function ensureBackendRunning() {
  if (await checkBackendAlive()) {
    return true;
  }

  const backendLaunch = resolveBackendLaunch();
  if (!backendLaunch) {
    return false;
  }

  const persistentDataDir = ensurePersistentDataDir(backendLaunch.defaultConfigDir);

  djangoProcess = spawn(
    backendLaunch.command,
    backendLaunch.args,
    {
      cwd: backendLaunch.cwd,
      windowsHide: true,
      stdio: 'ignore',
      env: {
        ...process.env,
        MIXU_DATA_DIR: persistentDataDir,
      },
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
    const isInternalOrPrint =
      !url ||
      url === 'about:blank' ||
      url.startsWith('http://127.0.0.1') ||
      url.startsWith('http://localhost') ||
      url.startsWith('blob:');
    if (isInternalOrPrint) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          title: 'Mixu Hospital',
          icon: iconPath,
          autoHideMenuBar: true,
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
          },
        },
      };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const isInternal =
      url.startsWith('http://127.0.0.1') ||
      url.startsWith('http://localhost') ||
      url.startsWith('file://');
    if (!isInternal) {
      event.preventDefault();
      shell.openExternal(url);
    }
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
