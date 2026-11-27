<template>
  <main v-if="retrieved">
    <router-view />
  </main>
  <div
    v-show="appStore.loading"
    class="fixed w-full h-full top-0 left-0 z-50 flex justify-center items-center bg-opacity-40 bg-black"
  >
    <ui-spinner :size="50" />
  </div>

  <ui-dialog />
</template>

<script>
import { ref, onMounted, onUnmounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useTheme } from './composable/theme';
import { useStore } from './store';
import { useNoteStore } from './store/note';
import { useCreateActions } from './composable/createActions';
import { seedWelcomeNote } from './utils/welcome-note';
import Mousetrap from '@/lib/mousetrap';
import { useAppStore } from './store/app';
import { useTranslation } from './composable/translations';

export default {
  setup() {
    const theme = useTheme();
    const store = useStore();
    const router = useRouter();
    const retrieved = ref(false);

    const appStore = useAppStore();

    const selectedFont = appStore.setting.selectedFont;
    const selectedCodeFont = appStore.setting.selectedCodeFont;
    const selectedDarkText = appStore.setting.darkText;
    const colorScheme = appStore.setting.colorScheme;
    const editorWidth = appStore.setting.editorWidth;

    document.documentElement.style.setProperty('--selected-font', selectedFont);
    document.documentElement.style.setProperty(
      '--selected-font-code',
      selectedCodeFont
    );
    document.documentElement.style.setProperty(
      '--selected-dark-text',
      selectedDarkText
    );
    document.documentElement.classList.add(colorScheme);
    document.documentElement.style.setProperty('--selected-width', editorWidth);

    const zoom = async () => {
      const zoomLevel = appStore.setting.zoomLevel;
      if (!zoomLevel) {
        appStore.setSettingStorage('zoomLevel', 1.0);
        window.electron.ipcRenderer.callMain('app:set-zoom', 1.0);
      }
    };
    const translations = ref({ dialog: {}, settings: {} });

    onMounted(async () => {
      await useTranslation().then((trans) => {
        if (trans) {
          translations.value = trans;
        }
      });

      document.body.style.zoom = state.zoomLevel;

      const platform = navigator.userAgent.toLowerCase();
      const isWindowsOrLinux =
        platform.includes('win') || platform.includes('linux');

      if (isWindowsOrLinux) {
        Mousetrap.bind(['ctrl+=', 'ctrl+plus'], () => {
          setZoom(Math.min(parseFloat(state.zoomLevel) + 0.1, 3.0));
        });

        Mousetrap.bind('ctrl+-', () => {
          setZoom(Math.max(parseFloat(state.zoomLevel) - 0.1, 0.5));
        });

        Mousetrap.bind('ctrl+0', () => {
          setZoom(1.0);
        });
      }

    });

    onUnmounted(() => {
      appStore.updateToStorage();
    });

    store.retrieve().then(async () => {
      await seedWelcomeNote(useNoteStore());
      retrieved.value = true;
    });

    // 全域快速鍵。首頁離開時會把快速鍵清掉，所以每次換頁重綁一次。
    const { addNote, addFolder } = useCreateActions();
    const shortcuts = {
      'mod+n': addNote,
      'mod+shift+f': addFolder,
      'mod+shift+n': () => router.push('/'),
      'mod+shift+l': () => theme.setTheme(theme.isDark() ? 'light' : 'dark'),
    };
    const bindShortcuts = () =>
      Mousetrap.bind(Object.keys(shortcuts), (event, combo) => {
        event.preventDefault();
        shortcuts[combo]();
      });
    bindShortcuts();
    router.afterEach(() => setTimeout(bindShortcuts, 0));
    window.addNote = addNote;

    if (appStore.setting.openLastEdited) {
      const lastNoteEdit = appStore.setting.lastNoteEdit;
      if (lastNoteEdit) router.push(`/note/${lastNoteEdit}`);
    }

    theme.loadTheme();

    window.electron.ipcRenderer.callMain(
      'app:set-zoom',
      appStore.setting.zoomLevel || 1
    );
    window.electron.ipcRenderer.callMain(
      'app:change-menu-visibility',
      appStore.setting.visibilityMenubar !== true || false
    );

    const state = reactive({
      zoomLevel: appStore.setting.zoomLevel || 1.0,
    });

    const setZoom = (newZoomLevel) => {
      window.electron.ipcRenderer.callMain('app:set-zoom', newZoomLevel);
      state.zoomLevel = newZoomLevel.toFixed(1);
      appStore.setSettingStorage('zoomLevel', parseFloat(state.zoomLevel));
      document.body.style.zoom = state.zoomLevel;
    };

    return {
      state,
      setZoom,
      store,
      retrieved,
      zoom,
      appStore,
    };
  },
};
</script>
