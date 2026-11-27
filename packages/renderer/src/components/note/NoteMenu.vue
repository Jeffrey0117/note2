<template>
  <div
    class="bg-white dark:bg-neutral-800 border overflow-x-auto z-20 top-2 w-full left-0 p-1 sticky rounded-lg shadow-lg no-print no-scrollbar"
  >
    <div class="w-full h-full flex items-center">
      <button
        v-tooltip.group="'返回'"
        class="transition hoverable h-8 px-1 rounded-lg"
        @click="goBack"
      >
        <v-remixicon name="riArrowDownLine" class="rotate-90" />
      </button>
      <hr class="border-r mx-2 h-6" />
      <!-- 文字樣式：標題／大標／小標／內文 -->
      <ui-popover padding="p-2 flex flex-col print:hidden">
        <template #trigger>
          <button
            v-tooltip.group="translations.menu.headings"
            :class="{ 'is-active': editor.isActive('heading') }"
            class="transition hoverable h-8 px-1 rounded-lg flex items-center"
          >
            <v-remixicon name="riHeading" />
            <v-remixicon name="riArrowDownSLine" class="opacity-70 size-4" />
          </button>
        </template>
        <button
          v-for="style in textStyles"
          :key="style.name"
          :class="{ 'is-active': style.isActive() }"
          class="flex items-center p-2 rounded-lg text-black dark:text-[color:var(--selected-dark-text)] hover:bg-neutral-100 dark:hover:bg-[#353333] transition duration-200"
          @click="style.handler"
        >
          <v-remixicon :name="style.icon" />
          <p
            class="font-medium text-neutral-800 dark:text-[color:var(--selected-dark-text)] pl-2 whitespace-nowrap"
          >
            {{ style.title }}
          </p>
        </button>
      </ui-popover>
      <hr class="border-r mx-2 h-6" />
      <button
        v-for="action in textFormatting"
        :key="action.name"
        v-tooltip.group="action.title"
        :class="{ 'is-active': editor.isActive(action.activeState) }"
        class="transition hoverable h-8 px-1 rounded-lg"
        @click="action.handler"
      >
        <v-remixicon :name="action.icon" />
      </button>
      <hr class="border-r mx-2 h-6" />
      <template v-if="!isTableActive">
        <button
          v-for="action in lists"
          :key="action.name"
          v-tooltip.group="action.title"
          :class="{ 'is-active': editor.isActive(action.activeState) }"
          class="transition hoverable h-8 px-1 rounded-lg"
          @click="action.handler"
        >
          <v-remixicon :name="action.icon" />
        </button>
        <hr class="border-r mx-2 h-6" />
        <button
          v-tooltip.group="translations.menu.table"
          class="transition hoverable h-8 px-1 rounded-lg"
          @click="insertTable"
        >
          <v-remixicon name="riTableLine" />
        </button>
        <button
          v-tooltip.group="translations.menu.image"
          class="transition hoverable h-8 px-1 rounded-lg"
          @click="editorImage.select(true)"
        >
          <v-remixicon name="riImageLine" />
        </button>
        <button
          v-tooltip.group="translations.menu.link"
          :class="{ 'is-active': editor.isActive('link') }"
          class="transition hoverable h-8 px-1 rounded-lg"
          @click="editor.chain().focus().toggleLink({ href: '' }).run()"
        >
          <v-remixicon name="riLink" />
        </button>
      </template>
      <template v-else>
        <button
          v-for="action in tableActions"
          :key="action.name"
          v-tooltip.group="action.title"
          class="transition hoverable h-8 px-1 rounded-lg"
          @click="action.handler"
        >
          <v-remixicon :name="action.icon" />
        </button>
      </template>
      <div class="flex-grow"></div>
      <button
        v-tooltip.group="translations.menu.delete"
        class="hoverable h-8 px-1 rounded-lg"
        @click="deleteNote"
      >
        <v-remixicon name="riDeleteBin6Line" />
      </button>
    </div>
  </div>
</template>

<script>
import { onMounted, onUnmounted, computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useGroupTooltip } from '@/composable/groupTooltip';
import { useEditorImage } from '@/composable/editorImage';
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
    const editorImage = useEditorImage(props.editor);
    const translations = ref({ menu: {}, card: {} });

    useGroupTooltip();

    const chain = () => props.editor.chain().focus();

    const textStyles = computed(() => [
      ...['標題', '大標', '小標'].map((title, index) => ({
        name: `heading-${index + 1}`,
        title,
        icon: `riH${index + 1}`,
        isActive: () => props.editor.isActive('heading', { level: index + 1 }),
        handler: () =>
          chain()
            .toggleHeading({ level: index + 1 })
            .run(),
      })),
      {
        name: 'paragraph',
        title: translations.value.menu.paragraph,
        icon: 'riParagraph',
        isActive: () => props.editor.isActive('paragraph'),
        handler: () => chain().setParagraph().run(),
      },
    ]);

    const textFormatting = computed(() => [
      {
        name: 'bold',
        title: translations.value.menu.bold,
        icon: 'riBold',
        activeState: 'bold',
        handler: () => chain().toggleBold().run(),
      },
      {
        name: 'italic',
        title: translations.value.menu.italic,
        icon: 'riItalic',
        activeState: 'italic',
        handler: () => chain().toggleItalic().run(),
      },
      {
        name: 'underline',
        title: translations.value.menu.underline,
        icon: 'riUnderline',
        activeState: 'underline',
        handler: () => chain().toggleUnderline().run(),
      },
      {
        name: 'strikethrough',
        title: translations.value.menu.strikethrough,
        icon: 'riStrikethrough',
        activeState: 'strike',
        handler: () => chain().toggleStrike().run(),
      },
    ]);

    const lists = computed(() => [
      {
        name: 'check-list',
        title: translations.value.menu.checkList,
        icon: 'riListCheck2',
        activeState: 'taskList',
        handler: () => chain().toggleTaskList().run(),
      },
      {
        name: 'bullet-list',
        title: translations.value.menu.bulletList,
        icon: 'riListUnordered',
        activeState: 'bulletList',
        handler: () => chain().toggleBulletList().run(),
      },
      {
        name: 'ordered-list',
        title: translations.value.menu.orderedList,
        icon: 'riListOrdered',
        activeState: 'orderedList',
        handler: () => chain().toggleOrderedList().run(),
      },
    ]);

    const tableActions = computed(() => {
      const menu = translations.value.menu;
      return [
        ['addRowAbove', 'riInsertRowTop', () => chain().addRowBefore().run()],
        ['addRowBelow', 'riInsertRowBottom', () => chain().addRowAfter().run()],
        ['deleteRow', 'riDeleteRow', () => chain().deleteRow().run()],
        [
          'addColumnLeft',
          'riInsertColumnLeft',
          () => chain().addColumnBefore().run(),
        ],
        [
          'addColumnRight',
          'riInsertColumnRight',
          () => chain().addColumnAfter().run(),
        ],
        ['deleteColumn', 'riDeleteColumn', () => chain().deleteColumn().run()],
        ['deleteTable', 'riDeleteBin6Line', () => chain().deleteTable().run()],
      ].map(([name, icon, handler]) => ({
        name,
        icon,
        handler,
        title: menu[name],
      }));
    });

    const isTableActive = computed(
      () =>
        props.editor.isActive('tableCell') ||
        props.editor.isActive('tableHeader')
    );

    function insertTable() {
      chain().insertTable({ rows: 3, cols: 3, withHeaderRow: false }).run();
    }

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
    });

    onMounted(async () => {
      translations.value = await useTranslation();
    });

    return {
      translations,
      textStyles,
      textFormatting,
      lists,
      tableActions,
      isTableActive,
      editorImage,
      insertTable,
      goBack,
      deleteNote,
    };
  },
};
</script>

<style scoped>
@media print {
  .no-print {
    visibility: hidden;
  }
}

button {
  @apply hover:text-neutral-800 dark:hover:text-[color:var(--selected-dark-text)];
}

button.is-active {
  @apply text-primary dark:text-secondary hover:text-primary dark:hover:text-secondary;
}
</style>
