// modules/window-manager.js
import { BrowserWindow, shell, nativeTheme } from 'electron';
import windowStateKeeper from 'electron-window-state';
import { join } from 'path';
import { URL } from 'url';
import { existsSync } from 'fs';

const iconPath = join(__dirname, '../../../buildResources/icon.png');

export class WindowManager {
  constructor() {
    this.mainWindow = null;
    this.env = import.meta.env;
  }

  async createWindow() {
    const mainWindowState = windowStateKeeper({
      // 換了檔名，之前記住的大視窗尺寸就不會再套回來
      file: 'note2-window.json',
      defaultWidth: 400,
      defaultHeight: 680,
    });

    this.mainWindow = new BrowserWindow({
      show: false,
      x: mainWindowState.x,
      y: mainWindowState.y,
      width: mainWindowState.width,
      height: mainWindowState.height,
      minWidth: 300,
      minHeight: 360,
      autoHideMenuBar: true,
      // 從原始碼跑的時候視窗圖示吃這張；裝好的版本用執行檔自己的圖示
      ...(existsSync(iconPath) ? { icon: iconPath } : {}),
      backgroundColor: nativeTheme.shouldUseDarkColors ? '#000000' : '#FFFFFF',
      webPreferences: {
        preload: join(__dirname, '../../preload/dist/index.cjs'),
        contextIsolation: this.env.MODE !== 'test',
        enableRemoteModule: this.env.MODE === 'test',
        nodeIntegration: true,
        spellcheck: true,
      },
    });

    mainWindowState.manage(this.mainWindow);
    this.mainWindow.setMenuBarVisibility(false);

    this.setupWindowEvents();
    await this.loadPage();

    return this.mainWindow;
  }

  setupWindowEvents() {
    this.mainWindow.on('ready-to-show', () => {
      this.mainWindow?.show();

      if (this.env.MODE === 'development') {
        if (process.env.NOTE2_DEVTOOLS) this.mainWindow?.webContents.openDevTools();
      }
    });

    this.mainWindow?.webContents.setWindowOpenHandler((details) => {
      const url = details.url;
      if (url.startsWith('note://')) return;

      shell.openExternal(url);
      return { action: 'deny' };
    });
  }

  async loadPage() {
    const pageUrl =
      this.env.MODE === 'development'
        ? this.env.VITE_DEV_SERVER_URL
        : new URL(
            '../renderer/dist/index.html',
            'file://' + __dirname
          ).toString();

    await this.mainWindow.loadURL(pageUrl);
  }

  getWindow() {
    return this.mainWindow;
  }

  focusWindow() {
    if (this.mainWindow) {
      if (this.mainWindow.isMinimized()) {
        this.mainWindow.restore();
      }
      this.mainWindow.focus();
    }
  }

  sendToRenderer(channel, data) {
    if (
      this.mainWindow &&
      !this.mainWindow.isDestroyed() &&
      this.mainWindow.webContents &&
      !this.mainWindow.webContents.isDestroyed()
    ) {
      this.mainWindow.webContents.send(channel, data);
    }
  }

  executeJavaScript(code) {
    if (this.mainWindow && this.mainWindow.webContents) {
      return this.mainWindow.webContents.executeJavaScript(code);
    }
  }

  isLoading() {
    return this.mainWindow?.webContents.isLoading() || false;
  }
}
