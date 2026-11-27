<template>
  <div
    v-if="note"
    class="editor mx-auto relative px-4 lg:px-0 pb-6"
  >
    <button
      v-if="
        (showBack && !store.inReaderMode) ||
        ($route.query.linked && !store.inReaderMode)
      "
      class="ltr:left-0 rtl:right-0 ml-24 mt-4 fixed group print:hidden"
      title="返回"
      @click="goBack"
    >
      <v-remixicon
        name="riArrowDownLine"
        class="mr-2 -ml-1 rtl:ml-0 group-hover:-translate-x-1 transform transition rotate-90 rtl:-rotate-90"
      />
    </button>

    <template v-if="editor">
      <note-menu v-bind="{ editor, id, note }" class="mb-6" />
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-4"
      >
        <note-search
          v-if="showSearch"
          v-bind="{ editor }"
          @close="closeSearch"
          @keyup.esc="closeSearch"
        />
      </transition>
    </template>
    <div
      ref="titleDiv"
      contenteditable="true"
      class="text-5xl outline-none block font-bold bg-transparent w-full mb-6 cursor-text title-placeholder"
      :placeholder="translations.editor.untitledNote"
      @input="updateNote({ title: $event.target.innerText })"
      @keydown="disallowedEnter"
    ></div>
    <note-editor
      :id="$route.params.id"
      ref="noteEditor"
      :key="$route.params.id"
      :model-value="note.content"
      :cursor-position="note.lastCursorPosition"
      @update="
        autoScroll();
        updateNote({ content: $event });
      "
      @init="editor = $event"
      @keyup.down="autoScroll"
    />
  </div>
</template>

<script>
import {
  ref,
  shallowRef,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from 'vue';
import { useTranslation } from '@/composable/translations';
import { useRouter, onBeforeRouteLeave, useRoute } from 'vue-router';
import { useNoteStore } from '@/store/note';
import { useStore } from '@/store';
import { useStorage } from '@/composable/storage';
import { debounce } from '@/utils/helper';
import Mousetrap from '@/lib/mousetrap';
import NoteEditor from '@/components/note/NoteEditor.vue';
import NoteMenu from '@/components/note/NoteMenu.vue';
import NoteSearch from '@/components/note/NoteSearch.vue';
import { useAppStore } from '../../store/app';

export default {
  components: { NoteEditor, NoteMenu, NoteSearch },
  setup() {
    const store = useStore();
    const route = useRoute();
    const router = useRouter();
    const storage = useStorage();
    const noteStore = useNoteStore();
    const appStore = useAppStore();

    const editor = shallowRef(null);
    const noteEditor = ref();
    const showSearch = shallowRef(false);

    const id = computed(() => route.params.id);
    const note = computed(() => noteStore.getById(id.value));

    const showBack = computed(() => {
      const back = router.options.history.state.back;
      if (!back) return false;
      if (back === '/' || back.includes('/#/?')) return false;
      return true;
    });

    function goBack() {
      const from = router.options.history.state.back;

      if (!from) {
        router.push('/');
        return;
      }

      if (from.includes('/folder/') || from.includes('/archive/')) {
        router.go(-1);
        return;
      }

      if (from.includes('/note/')) {
        router.go(-1);
        return;
      }

      router.push('/');
    }

    const autoScroll = debounce(() => {
      if (!noteEditor.value) {
        return;
      }
      const lastChild =
        noteEditor.value.$el.querySelector('.ProseMirror').lastChild;
      if (
        !(
          document.body.scrollHeight >
          (window.innerHeight || document.documentElement.clientHeight)
        )
      ) {
        return;
      }
      const selection = window.getSelection();
      if (!lastChild.contains(selection.anchorNode)) {
        return;
      }
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const lastRect = lastChild.getBoundingClientRect();

      const lineHeight = rect.height;

      const offset = Math.abs(rect.bottom - lastRect.bottom);
      if (lastRect.top + lastRect.height <= window.innerHeight) {
        return;
      }
      if (lineHeight === 0) {
        lastChild.scrollIntoView();
      } else if (offset < lineHeight) {
        lastChild.scrollIntoView();
      }
    }, 50);

    const persistNote = (data) => {
      if (!note.value?.id) return;

      return noteStore.update(note.value.id, {
        ...data,
        updatedAt: Date.now(),
      });
    };

    const updateNote = debounce((data) => persistNote(data), 250);

    async function flushPendingNote() {
      await updateNote.flush();
    }

    function handleBeforeUnload() {
      flushPendingNote();
    }

    function closeSearch() {
      showSearch.value = false;
    }

    watch(
      () => route.params.id,
      (noteId, oldNoteId) => {
        if (oldNoteId) {
          noteStore.update(oldNoteId, {
            lastCursorPosition: editor.value?.state.selection.to,
          });
        }

        if (!noteId) return;

        storage.get(`notes.${noteId}`).then((data) => {
          if (!data || data.id === '') {
            router.push('/');
          } else {
            store.activeNoteId = data.id;
            appStore.setSettingStorage('lastNoteEdit', noteId);
          }
        });
      },
      { immediate: true }
    );

    onMounted(() => {
      Mousetrap.bind(['mod+f', 'alt+left'], (event, combo) => {
        if (combo === 'mod+f') {
          document.querySelector('.editor-search input')?.focus();

          showSearch.value = true;
        } else if (route.query.linked) {
          router.back();
        }
      });
    });
    onBeforeRouteLeave(async () => {
      await flushPendingNote();

      Mousetrap.unbind('mod+f');
    });

    onMounted(() => {
      window.addEventListener('beforeunload', handleBeforeUnload);
    });

    onBeforeUnmount(() => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      flushPendingNote();
    });

    // Translations
    const translations = ref({
      editor: {},
      card: {},
      index: {},
    });

    onMounted(async () => {
      await useTranslation().then((trans) => {
        if (trans) {
          translations.value = trans;
        }
      });
    });

    const focusEditor = () =>
      noteEditor.value?.$el?.querySelector('*[tabindex="0"]')?.focus();
    const disallowedEnter = (event) => {
      if (event && event.key === 'Enter') {
        focusEditor();
        event.returnValue = false;
      }
    };

    watch(
      () => store.showPrompt,
      (n) => {
        if (!n) {
          focusEditor();
        }
      }
    );

    const titleDiv = ref(null);

    onMounted(() => {
      if (titleDiv.value && note.value.title) {
        titleDiv.value.innerText = note.value.title;
      }
    });

    watch(
      () => note.value?.id,
      () => {
        if (!titleDiv.value) return;

        titleDiv.value.innerText = note.value?.title || '';
      },
      { immediate: true }
    );

    return {
      id,
      showBack,
      titleDiv,
      goBack,
      noteEditor,
      note,
      translations,
      store,
      editor,
      showSearch,
      updateNote,
      flushPendingNote,
      closeSearch,
      disallowedEnter,
      autoScroll,
    };
  },
};
</script>

<style scoped>
.title-placeholder:empty::before {
  content: attr(placeholder);
  color: #a1a1aa;
}

:root {
  --selected-width: '54rem';
}

.editor {
  max-width: var(--selected-width);
}
</style>
