const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

process.env.NODE_ENV = 'production';

let mainWindow;
let serverProcess;

function waitForServer(url, callback) {
  const check = () => {
    http.get(url, () => {
      callback();
    }).on('error', () => {
      setTimeout(check, 500);
    });
  };
  check();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800
  });

  waitForServer('http://localhost:5000', () => {
    mainWindow.loadURL('http://localhost:5000');
  });

  mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  const serverPath = app.isPackaged
    ? path.join(process.resourcesPath, 'server', 'index.js')
    : path.join(__dirname, 'server', 'index.js');

  const serverCwd = app.isPackaged
    ? path.join(process.resourcesPath, 'server')
    : path.join(__dirname, 'server');

 serverProcess = spawn(process.execPath, [serverPath], {
  cwd: serverCwd,
  env: {
    ...process.env,
    ELECTRON_RUN_AS_NODE: '1',
    NODE_ENV: 'production',
    PORT: '5000',
    APP_USER_DATA_PATH: app.getPath('userData')
  },
  windowsHide: true,
  stdio: 'inherit'
});

  createWindow();
});

app.on('window-all-closed', () => {
  if (serverProcess) serverProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (serverProcess) serverProcess.kill();
});