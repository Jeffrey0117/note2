<template>
  <div class="flex items-center gap-1 flex-shrink-0 no-print">
    <button
      v-tooltip="'新增資料夾 (Ctrl+Shift+F)'"
      class="p-2 rounded-lg transition text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
      @click="addFolder"
    >
      <v-remixicon name="riFolderAddLine" />
    </button>
    <button
      v-tooltip="'新增備忘錄 (Ctrl+N)'"
      class="p-2 rounded-lg transition text-primary bg-input"
      @click="addNote"
    >
      <v-remixicon name="riAddFill" />
    </button>
  </div>
</template>

<script setup>
import { useCreateActions } from '@/composable/createActions';

const { addNote, addFolder } = useCreateActions();
</script>
