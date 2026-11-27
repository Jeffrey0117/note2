<template>
  <ui-card
    class="hover:ring-1 hover:ring-secondary hover:bg-primary/5 dark:hover:bg-primary/10 group transition flex flex-row items-center overflow-hidden"
    @click="!isRenaming && $router.push(`/folder/${folder.id}`)"
  >
    <div
      class="h-10 w-10 rounded-lg flex items-center justify-center bg-neutral-100 dark:bg-neutral-700 flex-shrink-0"
    >
      <v-remixicon name="riFolder5Fill" class="w-6 h-6 text-primary" />
    </div>

    <div class="flex flex-col flex-grow min-w-0 ml-2">
      <div
        v-if="!isRenaming"
        :to="`/folder/${folder.id}`"
        class="w-fit block group truncate font-medium hover:text-primary transition-colors"
        @click.stop="startRenaming"
      >
        {{ folder.name || translations.card.untitledFolder }}
      </div>

      <input
        v-else
        ref="renameInput"
        v-model="newName"
        class="flex-1 bg-transparent focus:outline-none font-medium"
        autofocus
        @keydown.enter.prevent="saveRename"
        @keydown.esc.prevent="cancelRename"
        @blur="saveRename"
      />
    </div>

    <div
      class="flex z-10 items-center text-neutral-600 dark:text-neutral-200 gap-2"
    >
      <button
        v-tooltip.group="translations.card.rename"
        type="button"
        class="hover:text-neutral-900 dark:hover:text-[color:var(--selected-dark-text)] transition invisible group-hover:visible"
        @click.stop="startRenaming"
      >
        <v-remixicon name="riEditLine" />
      </button>

      <button
        v-tooltip.group="translations.card.moveToFolder"
        class="hover:text-neutral-900 dark:hover:text-[color:var(--selected-dark-text)] transition invisible group-hover:visible"
        @click.stop="showFolderMoveModal = true"
      >
        <v-remixicon name="riFolderTransferLine" />
      </button>

      <button
        v-tooltip.group="translations.card.delete"
        type="button"
        class="hover:text-red-500 rtl: dark:hover:text-red-400 transition invisible group-hover:visible"
        @click.stop="deleteFolder"
      >
        <v-remixicon name="riDeleteBin6Line" />
      </button>
    </div>

    <folder-tree
      v-model="showFolderMoveModal"
      :folders="[folder]"
      mode="folder"
    />
  </ui-card>
</template>

<script setup>
import { useTranslation } from '@/composable/translations';
import { ref, nextTick, onMounted } from 'vue';
import { useFolderStore } from '@/store/folder';
import { useDialog } from '@/composable/dialog';
import FolderTree from './FolderTree.vue';

const props = defineProps({
  folder: {
    type: Object,
    required: true,
  },
});

const folderStore = useFolderStore();

const showFolderMoveModal = ref(false);

const dialog = useDialog();
const isRenaming = ref(false);
const newName = ref(props.folder.name);
const renameInput = ref(null);
function startRenaming() {
  newName.value = props.folder.name;
  isRenaming.value = true;
  nextTick(() => {
    renameInput.value?.focus();
    renameInput.value?.select();
  });
}

function saveRename() {
  if (!newName.value.trim()) {
    newName.value = props.folder.name;
  } else if (newName.value !== props.folder.name) {
    folderStore.update(props.folder.id, { name: newName.value.trim() });
  }
  isRenaming.value = false;
}

function cancelRename() {
  isRenaming.value = false;
  newName.value = props.folder.name;
}

function deleteFolder() {
  dialog.confirm({
    title: translations.value.card.confirmPromptFolder,
    okText: translations.value.card.delete,
    cancelText: translations.value.card.cancel,
    onConfirm: () =>
      folderStore.delete(props.folder.id, { deleteContents: true }),
  });
}

const translations = ref({
  card: {},
  inxed: {},
});

onMounted(async () => {
  await useTranslation().then((trans) => {
    if (trans) {
      translations.value = trans;
    }
  });
});
</script>

<style scoped>
.folder-card {
  min-width: 320px;
}

.folder-card:hover .group-hover\:opacity-100 {
  opacity: 1;
}
</style>
