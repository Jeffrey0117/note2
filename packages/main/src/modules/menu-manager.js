// modules/menu-manager.js
import { Menu, app } from 'electron';
import * as browserStorage from 'electron-browser-storage';

const { localStorage } = browserStorage;
const isMac = process.platform === 'darwin';

export class MenuManager {
  constructor() {
    this.windowManager = null;
  }

  async initialize(windowManager) {
    this.windowManager = windowManager;

    await this.setupContextMenu();

    const translations = await this.getTranslations();

    await this.createApplicationMenu(translations);
    await this.createDockMenu(translations);
  }

  // Context Menu
  async setupContextMenu() {
    const { Menu } = require('electron');
    const win = this.windowManager.getWindow();

    if (!win) return;

    const menu = Menu.buildFromTemplate([
      { role: 'undo', label: '還原' },
      { role: 'redo', label: '重做' },
      { type: 'separator' },
      { role: 'cut', label: '剪下' },
      { role: 'copy', label: '複製' },
      { role: 'paste', label: '貼上' },
      { role: 'selectAll', label: '全選' },
      ...(isMac
        ? [
            { type: 'separator' },
            { role: 'startSpeaking' },
            { role: 'stopSpeaking' },
          ]
        : []),
    ]);

    win.webContents.on('context-menu', (_event, params) => {
      if (params.isEditable) {
        menu.popup({
          window: win,
          x: params.x,
          y: params.y,
          ...(isMac && { frame: win.webContents.mainFrame }),
        });
      }
    });
  }

  // Application Menu
  async createApplicationMenu(translations) {
    const template = this.buildMenuTemplate(translations);
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  buildMenuTemplate(translations) {
    return [
      // macOS app menu
      ...(isMac ? [this.createAppMenu()] : []),

      // File menu
      this.createFileMenu(translations),

      // Edit menu
      this.createEditMenu(),

      // View menu
      this.createViewMenu(),

      // Window menu
      this.createWindowMenu(),

    ];
  }

  createAppMenu() {
    return {
      label: app.name,
      submenu: [
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit', label: '結束' },
      ],
    };
  }

  createFileMenu(translations) {
    return {
      label: '檔案',
      submenu: [
        {
          label: translations.commands.newNote,
          accelerator: 'CmdOrCtrl+N',
          click: () => this.addNoteFromMenu(),
        },
        isMac ? { role: 'close', label: '關閉視窗' } : { role: 'quit', label: '結束' },
      ],
    };
  }

  createEditMenu() {
    return {
      label: '編輯',
      submenu: [
        { role: 'undo', label: '還原' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪下' },
        { role: 'copy', label: '複製' },
        { role: 'paste', label: '貼上' },
        ...(isMac
          ? [
              { role: 'pasteAndMatchStyle' },
              { role: 'delete', label: '刪除' },
              { role: 'selectAll', label: '全選' },
              { type: 'separator' },
              {
                label: 'Speech',
                submenu: [{ role: 'startSpeaking' }, { role: 'stopSpeaking' }],
              },
            ]
          : [{ role: 'delete', label: '刪除' }, { type: 'separator' }, { role: 'selectAll', label: '全選' }]),
      ],
    };
  }

  createViewMenu() {
    return {
      label: '顯示方式',
      submenu: [
        { role: 'reload', label: '重新載入' },
        { role: 'forceReload', label: '強制重新載入' },
        { role: 'toggleDevTools', label: '開發人員工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '實際大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '縮小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全螢幕' },
      ],
    };
  }

  createWindowMenu() {
    return {
      label: '視窗',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'zoom' },
        ...(isMac
          ? [
              { type: 'separator' },
              { role: 'front' },
              { type: 'separator' },
              { role: 'window' },
            ]
          : [{ role: 'close', label: '關閉視窗' }]),
      ],
    };
  }

  addNoteFromMenu() {
    if (this.windowManager) {
      this.windowManager.executeJavaScript('addNote();');
    }
  }

  // Dock Menu
  async createDockMenu(translations) {
    const dockMenu = Menu.buildFromTemplate([
      {
        label: translations.commands.newNote,
        click: () => this.addNoteFromMenu(),
      },
    ]);

    app.dock?.setMenu(dockMenu);
  }

  async getTranslations() {
    const translations = await import(
      '../../../renderer/src/assets/locales/zh.json'
    );
    return translations.default;
  }
}
