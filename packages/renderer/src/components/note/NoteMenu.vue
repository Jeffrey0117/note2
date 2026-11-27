<template>
  <!-- 備忘錄上面只有三顆：返回、核對清單、刪除。其他格式用鍵盤打。 -->
  <div
    class="note-bar sticky top-0 z-20 flex items-center py-2 -mx-6 px-6 no-print"
    :class="{ 'is-scrolled': scrolled }"
  >
    <button v-tooltip="'返回'" class="note-bar__btn" @click="goBack">
      <v-remixicon name="riArrowDownLine" class="rotate-90" />
    </button>
    <div class="flex-grow"></div>
    <button
      v-tooltip="'核對清單'"
      :class="{ 'is-active': editor.isActive('taskList') }"
      class="note-bar__btn"
      @click="editor.chain().focus().toggleTaskList().run()"
    >
      <v-remixicon name="riListCheck2" />
    </button>
    <button v-tooltip="'刪除'" class="note-bar__btn" @click="deleteNote">
      <v-remixicon name="riDeleteBin6Line" />
    </button>
  </div>
</template>

<script>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useDialog } from '@/composable/dialog';
import { useTranslation } from '@/composable/translations';
import { useNoteStore } from '@/store/note';
import Mousetrap from '@/lib/mousetrap';

export default {
  props: {
    editor: {
      type: Object,
      default: () => ({}),
    },
    id: {
      type: String,
      default: '',
    },
    note: {
      type: Object,
      required: true,
    },
  },
  setup(props) {
    const noteStore = useNoteStore();
    const router = useRouter();
    const dialog = useDialog();
    const translations = ref({ card: {} });

    // 內容捲到按鈕列底下時才畫一條線，沒捲的時候不要有線
    const scrolled = ref(false);
    const onScroll = () => {
      scrolled.value = window.scrollY > 4;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    function goBack() {
      const from = router.options.history.state.back;
      if (from && from.includes('/folder/')) router.back();
      else router.push('/');
    }

    function deleteNote() {
      dialog.confirm({
        title: translations.value.card.confirmPrompt,
        okText: translations.value.card.confirm,
        cancelText: translations.value.card.cancel,
        onConfirm: async () => {
          await noteStore.delete(props.id);
          router.push('/');
        },
      });
    }

    const shortcuts = {
      'mod+shift+d': deleteNote,
      'alt+left': goBack,
    };
    Mousetrap.bind(Object.keys(shortcuts), (event, combo) => {
      shortcuts[combo]();
    });

    onUnmounted(() => {
      Mousetrap.unbind(Object.keys(shortcuts));
      window.removeEventListener('scroll', onScroll);
    });

    onMounted(async () => {
      translations.value = await useTranslation();
    });

    return { goBack, deleteNote, scrolled };
  },
};
</script>

<style scoped>
.note-bar {
  @apply bg-white dark:bg-neutral-900 border-b border-transparent transition-colors;
}

.note-bar.is-scrolled {
  @apply border-neutral-200 dark:border-neutral-700;
}

.note-bar__btn {
  @apply p-2 rounded-lg transition text-neutral-500 dark:text-neutral-400;
}

.note-bar__btn:hover {
  @apply bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100;
}

.note-bar__btn.is-active {
  @apply text-primary;
}

@media print {
  .no-print {
    visibility: hidden;
  }
}
</style>
