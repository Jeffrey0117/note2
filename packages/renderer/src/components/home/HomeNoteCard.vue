<template>
  <div
    class="note-card group flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition hover:bg-neutral-100 dark:hover:bg-neutral-800"
    @click="openNote(note.id)"
  >
    <div class="flex-1 min-w-0">
      <div class="font-semibold truncate">
        {{ note.title || translations.card.untitledNote }}
      </div>
      <div class="text-sm text-neutral-500 dark:text-neutral-400 truncate">
        <span class="mr-2">{{
          formatDate(note.updatedAt || note.createdAt)
        }}</span>
        {{ truncateText(note.content, 120) || translations.card.content }}
      </div>
    </div>
    <div
      class="flex items-center gap-2 text-neutral-500 dark:text-neutral-300 flex-shrink-0"
    >
      <button
        v-tooltip.group="translations.card.moveToFolder"
        class="hover:text-neutral-900 dark:hover:text-white transition invisible group-hover:visible"
        @click.stop="showMoveModal = true"
      >
        <v-remixicon name="riFolderTransferLine" />
      </button>
      <button
        v-tooltip.group="translations.card.delete"
        class="hover:text-red-500 dark:hover:text-red-400 transition invisible group-hover:visible"
        @click.stop="deleteNote(note.id)"
      >
        <v-remixicon name="riDeleteBin6Line" />
      </button>
      <button
        v-tooltip.group="
          note.isBookmarked
            ? translations.card.removeBookmark
            : translations.card.bookmark
        "
        :class="
          note.isBookmarked
            ? 'text-primary'
            : 'hover:text-neutral-900 dark:hover:text-white transition invisible group-hover:visible'
        "
        @click.stop="toggleBookmark(note)"
      >
        <v-remixicon
          :name="note.isBookmarked ? 'riBookmarkFill' : 'riBookmarkLine'"
        />
      </button>
    </div>

    <folder-tree v-model="showMoveModal" :notes="[note]" mode="note" />
  </div>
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
