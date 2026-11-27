<template>
  <ui-card
    class="hover:ring-1 hover:ring-secondary hover:bg-primary/5 dark:hover:bg-primary/10 group note-card transition flex flex-col"
    padding="p-5"
    @click="openNote(note.id)"
  >
    <div>
      <div class="text-md font-semibold text-lg block line-clamp leading-tight">
        {{ note.title || translations.card.untitledNote }}
      </div>
    </div>
    <div
      class="text-neutral-600 block dark:text-[color:var(--selected-dark-text)] flex-1 overflow-hidden overflow-ellipsis"
      style="min-height: 64px"
    >
      {{ truncateText(note.content, 160) || translations.card.content }}
    </div>
    <div
      class="flex z-10 items-center mt-4 text-neutral-600 dark:text-neutral-200 gap-2"
    >
      <button
        v-tooltip.group="
          note.isBookmarked
            ? translations.card.removeBookmark
            : translations.card.bookmark
        "
        :class="[
          note.isBookmarked
            ? 'text-primary opacity-90 hover:opacity-100'
            : 'hover:text-neutral-900 dark:hover:text-[color:var(--selected-dark-text)] transition',
        ]"
        @click.stop="toggleBookmark(note)"
      >
        <v-remixicon
          :name="note.isBookmarked ? 'riBookmarkFill' : 'riBookmarkLine'"
        />
      </button>
      <button
        v-tooltip.group="translations.card.moveToFolder"
        class="hover:text-neutral-900 dark:hover:text-[color:var(--selected-dark-text)] transition invisible group-hover:visible"
        @click.stop="showMoveModal = true"
      >
        <v-remixicon name="riFolderTransferLine" />
      </button>
      <button
        v-tooltip.group="translations.card.delete"
        class="hover:text-red-500 rtl: dark:hover:text-red-400 transition invisible group-hover:visible"
        @click.stop="deleteNote(note.id)"
      >
        <v-remixicon name="riDeleteBin6Line" />
      </button>
      <div class="flex-grow"></div>
      <p class="text-overflow">
        {{ formatDate(note.updatedAt || note.createdAt) }}
      </p>
    </div>

    <folder-tree v-model="showMoveModal" :notes="[note]" mode="note" />
  </ui-card>
</template>

<script setup>
/* eslint-disable no-undef */
import dayjs from '@/lib/dayjs';
import { useNoteStore } from '@/store/note';
import { truncateText } from '@/utils/helper';
import { useGroupTooltip } from '@/composable/groupTooltip';
import { useTranslation } from '@/composable/translations';
import 'dayjs/locale/zh-tw';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useDialog } from '@/composable/dialog';
import FolderTree from './FolderTree.vue';

defineProps({
  note: {
    type: Object,
    default: () => ({}),
  },
});
const emit = defineEmits(['update']);

const router = useRouter();
const dialog = useDialog();
const showMoveModal = ref(false);

useGroupTooltip();

async function deleteNote(note) {
  const noteStore = useNoteStore();

  dialog.confirm({
    title: translations.value.card.confirmPrompt,
    okText: translations.value.card.confirm,
    cancelText: translations.value.card.cancel,
    onConfirm: async () => {
      await noteStore.delete(note);
    },
  });
}

dayjs.locale('zh-tw');

function formatDate(date) {
  return dayjs(date).fromNow();
}

// Translations
const translations = ref({
  card: {},
});

function openNote(noteId) {
  router.push(`/note/${noteId}`);
}

onMounted(async () => {
  await useTranslation().then((trans) => {
    if (trans) {
      translations.value = trans;
    }
  });
});

async function emitUpdate(payload) {
  emit('update', payload);
}

async function toggleBookmark(note) {
  emitUpdate({ isBookmarked: !note.isBookmarked });
}

</script>

<style>
.note-card.active-note .group-hover\:visible {
  visibility: visible;
}
</style>
