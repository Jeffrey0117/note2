// main.js
import path from 'path';
import { app } from 'electron';
import store from './store';
import { copySync, removeSync, existsSync } from 'fs-extra';
import { WindowManager } from './modules/window-manager.js';
import { ProtocolManager } from './modules/protocol-manager.js';
import { IPCHandlers } from './modules/ipc-handlers.js';
import { MenuManager } from './modules/menu-manager.js';
import { FileHandler } from './modules/file-handler.js';

// Migrate old data directory from "Beaver-notes" to "Beaver Notes"
// !!! To be removed in future versions !!!
async function migrateOldData() {
  const base = app.getPath('appData');
  const oldDir = path.join(base, 'Beaver-notes');
  const newDir = path.join(base, 'Beaver Notes');

  store.settings.set('dataDir', newDir);

  if (existsSync(oldDir)) {
    try {
      copySync(oldDir, newDir, { overwrite: true });
      removeSync(oldDir);
      console.log('[Migration] Old data migrated successfully.');
    } catch (e) {
      console.error('[Migration] Failed:', e);
    }
  }
}

class Application {
  constructor() {
    this.windowManager = new WindowManager();
    this.protocolManager = new ProtocolManager();
    this.ipcHandlers = new IPCHandlers();
    this.menuManager = new MenuManager();
    this.fileHandler = new FileHandler();

    this.protocolManager.registerSchemes();
  }

  async initialize() {
    try {
      await app.whenReady();

      await this.protocolManager.initialize();
      await this.ipcHandlers.initialize(this.windowManager);
      await this.windowManager.createWindow();
      await this.menuManager.initialize(this.windowManager);

      if (pendingFilePath) {
        this.fileHandler.handleFileOpen(
          { preventDefault() {} },
          pendingFilePath,
          this.windowManager
        );
        pendingFilePath = null;
      }

      this.fileHandler.handleStartupFile(this.windowManager);
      this.setupEventListeners();
    } catch (error) {
      console.error('Failed to initialize application:', error);
    }
  }

  setupEventListeners() {
    app.on('open-file', (event, filePath) => {
      this.fileHandler.handleFileOpen(event, filePath, this.windowManager);
    });

    app.on('second-instance', () => {
      this.windowManager.focusWindow();
    });

    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') app.quit();
    });

    app.on(
      'NSApplicationDelegate.applicationSupportsSecureRestorableState',
      () => true
    );
  }
}

// 資料夾名稱沿用原版，改名會讓既有的備忘錄找不到
app.setName('Beaver Notes');

// 開發時讓外部工具能連進來看畫面：NOTE2_DEBUG_PORT=9333
if (process.env.NOTE2_DEBUG_PORT) {
  app.commandLine.appendSwitch(
    'remote-debugging-port',
    process.env.NOTE2_DEBUG_PORT
  );
}

let pendingFilePath = null;
app.on('open-file', (event, filePath) => {
  event.preventDefault();
  pendingFilePath = filePath;
});

const isSingleInstance = app.requestSingleInstanceLock();
if (!isSingleInstance) {
  app.quit();
  process.exit(0);
}

if (process.env.PORTABLE_EXECUTABLE_DIR) {
  app.setPath(
    'userData',
    path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'data')
  );
}

const application = new Application();

(async () => {
  await migrateOldData();

  await app.whenReady();
  await application.initialize();
})();
