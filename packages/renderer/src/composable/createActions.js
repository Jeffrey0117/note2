// 新增備忘錄、新增資料夾。人在某個資料夾裡，就建在那個資料夾裡。
import { useRouter } from 'vue-router';
import { useNoteStore } from '@/store/note';
import { useFolderStore } from '@/store/folder';

export function useCreateActions() {
  const router = useRouter();
  const noteStore = useNoteStore();
  const folderStore = useFolderStore();

  async function currentFolderId() {
    const route = router.currentRoute.value;
    const id = route.name === 'Folder' ? route.params.id : null;
    return id && (await folderStore.exists(id)) ? id : null;
  }

  async function addNote() {
    const folderId = await currentFolderId();
    const { id } = await noteStore.add({ folderId });
    router.push(`/note/${id}`);
  }

  async function addFolder() {
    const parentId = await currentFolderId();
    await folderStore.add({ parentId });
  }

  return { addNote, addFolder };
}
