const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow = null;
let djangoProcess = null;
let staticServer = null;
let staticServerPort = null;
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
      if (urlPath === '/mixu-config.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        res.end(`window.__MIXU_API_URL__ = "http://${BACKEND_HOST}:${selectedBackendPort}/api";\n`);
        return;
      }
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
      staticServerPort = server.address().port;
      resolve(staticServerPort);
    });
  });
}

const BACKEND_HOST = '127.0.0.1';
let selectedBackendPort = 8000;

function getBackendCheckUrl() {
  return `http://${BACKEND_HOST}:${selectedBackendPort}/api/health/`;
}

function findAvailablePort(preferredPort = 8000) {
  const net = require('net');
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', () => {
      const fallback = net.createServer();
      fallback.unref();
      fallback.listen(0, BACKEND_HOST, () => {
        const port = fallback.address().port;
        fallback.close(() => resolve(port));
      });
    });
    srv.listen(preferredPort, BACKEND_HOST, () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
  });
}

const OPERATIONAL_OBJECT_FILES = {
  'patients.json': { patients: [] },
  'bills.json': { bills: [] },
  'echo_reports.json': { echo_reports: [] },
  'doctors.json': { doctors: [] },
  'appointments.json': { appointments: [] },
  'pharmacy_dispenses.json': { dispenses: [] },
  'nursing_tasks.json': { tasks: [] },
  'refund_requests.json': { refunds: [] },
  'expenses.json': { expenses: [] },
  'cashier_closings.json': { closings: [] },
  'tpa_claims.json': { claims: [] },
  'blood_bank.json': { units: [] },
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
  'contacts.json',
  'sessions.json',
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
  'branches.json',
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

  // 2. Copy required system configuration defaults (sanitize beds to Vacant)
  for (const name of CONFIG_FILES) {
    const target = path.join(dataDir, name);
    if (!fs.existsSync(target)) {
      const src = defaultConfigDir ? path.join(defaultConfigDir, name) : null;
      if (src && fs.existsSync(src)) {
        if (name === 'beds.json') {
          try {
            const raw = JSON.parse(fs.readFileSync(src, 'utf-8'));
            const list = Array.isArray(raw) ? raw : (raw.beds || []);
            const cleanBeds = list.map((b) => ({
              ...b,
              status: 'Vacant',
              is_occupied: false,
              current_patient_id: null,
              current_admission_id: null,
            }));
            const out = Array.isArray(raw) ? cleanBeds : { ...raw, beds: cleanBeds };
            fs.writeFileSync(target, JSON.stringify(out, null, 2), 'utf-8');
          } catch {
            fs.copyFileSync(src, target);
          }
        } else {
          fs.copyFileSync(src, target);
        }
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
    const req = http.get(getBackendCheckUrl(), { timeout: 1500 }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve(res.statusCode === 200 && parsed && parsed.service === 'mixu-backend');
        } catch {
          resolve(false);
        }
      });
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
      args: ['runserver', `${BACKEND_HOST}:${selectedBackendPort}`, '--noreload'],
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
        args: ['manage.py', 'runserver', `${BACKEND_HOST}:${selectedBackendPort}`, '--noreload'],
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

  selectedBackendPort = await findAvailablePort(8000);
  const backendLaunch = resolveBackendLaunch();
  if (!backendLaunch) {
    return false;
  }

  const persistentDataDir = ensurePersistentDataDir(backendLaunch.defaultConfigDir);
  const logPath = path.join(app.getPath('userData'), 'backend.log');
  let logFd = 'ignore';
  try {
    logFd = fs.openSync(logPath, 'a');
  } catch {
    logFd = 'ignore';
  }

  djangoProcess = spawn(
    backendLaunch.command,
    backendLaunch.args,
    {
      cwd: backendLaunch.cwd,
      windowsHide: true,
      stdio: ['ignore', logFd, logFd],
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

function mapExternalAppUrlToLocal(url) {
  if (!staticServerPort || !url) return null;
  if (url.startsWith('https://hiimesh0.github.io/mixuHos') || url.startsWith('http://hiimesh0.github.io/mixuHos')) {
    const idx = url.indexOf('#');
    const hashPart = idx >= 0 ? url.slice(idx) : '#/login';
    return `http://127.0.0.1:${staticServerPort}/${hashPart}`;
  }
  return null;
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
    const mappedLocal = mapExternalAppUrlToLocal(url);
    if (mappedLocal) {
      mainWindow.loadURL(mappedLocal);
      return { action: 'deny' };
    }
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
    const mappedLocal = mapExternalAppUrlToLocal(url);
    if (mappedLocal) {
      event.preventDefault();
      mainWindow.loadURL(mappedLocal);
      return;
    }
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
    mainWindow.loadURL(`http://127.0.0.1:${port}/marketing/index.html`);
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
