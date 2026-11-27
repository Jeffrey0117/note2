<template>
  <aside
    class="w-16 text-neutral-600 dark:text-[color:var(--selected-dark-text)] bg-neutral-50 dark:bg-neutral-800 border-r fixed text-center flex flex-col items-center h-full left-0 top-0 z-40 py-4 no-print"
  >
    <!-- Sidebar top icons-->
    <button
      v-tooltip:right="
        translations.sidebar.addNotes + ' (' + keyBinding + '+N)'
      "
      class="transition p-2 mb-4 text-primary bg-input rounded-lg focus:ring-primary"
      @click="addNote"
    >
      <v-remixicon name="riAddFill" />
    </button>
    <button
      v-tooltip:right="
        translations.sidebar.newFolder + ' (' + keyBinding + '+Shift+F)'
      "
      class="transition dark:hover:text-[color:var(--selected-dark-text)] hover:text-neutral-800 p-2 mb-4"
      @click="addFolder"
    >
      <v-remixicon name="riFolderAddLine" />
    </button>
    <button
      v-for="nav in navs"
      :key="nav.name"
      v-tooltip:right="
        `${nav.name} (${nav.shortcut.replace('mod', keyBinding)})`
      "
      :class="{
        'text-primary dark:text-primary': $route.fullPath === nav.path,
      }"
      class="transition dark:hover:text-[color:var(--selected-dark-text)] hover:text-neutral-800 p-2 mb-4"
      @click="handleNavigation(nav)"
    >
      <v-remixicon :name="nav.icon" />
    </button>
    <!-- Navbar bottom icons -->
    <div class="flex-grow"></div>
    <button
      v-tooltip:right="
        translations.sidebar.toggleDarkTheme + ' (' + keyBinding + '+Shift+L)'
      "
      :class="[theme.isDark() ? 'text-primary' : '']"
      class="transition p-2"
      @click="theme.setTheme(theme.isDark() ? 'light' : 'dark')"
    >
      <v-remixicon :name="theme.isDark() ? 'riSunLine' : 'riMoonClearLine'" />
    </button>
  </aside>
</template>

<script>
import { onUnmounted, onMounted, computed, ref } from 'vue';
import { useTranslation } from '@/composable/translations';
import { useTheme } from '@/composable/theme';
import { useRouter, useRoute } from 'vue-router';
import emitter from 'tiny-emitter/instance';
import Mousetrap from '@/lib/mousetrap';
import { useNoteStore } from '@/store/note';
import { useFolderStore } from '../../store/folder';
import { useAppStore } from '../../store/app';

export default {
  setup() {
    const theme = useTheme();
    const route = useRoute();
    const router = useRouter();
    const appStore = useAppStore();
    const noteStore = useNoteStore();
    const folderStore = useFolderStore();

    const isMacOS = navigator.platform.toUpperCase().includes('MAC');
    const keyBinding = isMacOS ? 'Cmd' : 'Ctrl';

    const navs = computed(() => [
      {
        name: translations.value.sidebar.notes,
        path: '/',
        icon: 'riBookletLine',
        shortcut: 'mod+Shift+N',
        action: () => {
          router.push('/');
        },
      },
    ]);

    const shortcuts = {
      'mod+n': addNote,
      'mod+shift+f': addFolder,
      'mod+shift+n': () => router.push('/'),
      'mod+shift+l': () => theme.setTheme(theme.isDark() ? 'light' : 'dark'),
    };

    emitter.on('new-note', addNote);
    emitter.on('new-folder', addFolder);
    emitter.on('dark', () => theme.setTheme('dark'));
    emitter.on('light', () => theme.setTheme('light'));

    Mousetrap.bind(Object.keys(shortcuts), (event, combo) => {
      shortcuts[combo]();
    });

    const currentFolderId = computed(() =>
      route.name === 'Folder' ? route.params.id ?? null : null
    );

    async function addNote() {
      const folderId =
        currentFolderId.value &&
        (await folderStore.exists(currentFolderId.value))
          ? currentFolderId.value
          : null;

      noteStore.add({ folderId }).then(({ id }) => {
        if (appStore.setting.openAfterCreation) {
          const target = `/note/${id}`;
          if (router.currentRoute.value.path !== target) {
            router.push(target);
          }
        }
      });
    }

    async function addFolder() {
      const parentId =
        currentFolderId.value &&
        (await folderStore.exists(currentFolderId.value))
          ? currentFolderId.value
          : null;

      await folderStore.add({ parentId });
    }

    if (typeof window !== 'undefined') {
      window.addNote = addNote;
    }

    onUnmounted(() => {
      emitter.off('new-note', addNote);
      emitter.off('new-folder', addFolder);
    });

    const translations = ref({
      sidebar: {},
      settings: {},
    });

    onMounted(async () => {
      await useTranslation().then((trans) => {
        if (trans) {
          translations.value = trans;
        }
      });
    });

    const handleNavigation = (nav) => {
      router.push(nav.path);
    };


    return {
      navs,
      translations,
      theme,
      currentFolderId,
      addNote,
      addFolder,
      noteStore,
      keyBinding,
      handleNavigation,
    };
  },
};
</script>
<style>
@media print {
  .no-print {
    visibility: hidden;
  }
}
</style>
