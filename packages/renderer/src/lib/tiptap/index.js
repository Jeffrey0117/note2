// note2 的編輯器只留備忘錄用得到的：
// 標題、粗斜底線刪除線、三種列表、表格、圖片、連結。
import { Editor } from '@tiptap/vue-3';
import heading from './exts/headings';
import Document from '@tiptap/extension-document';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import markdownEngine from './exts/markdown-engine';
import { Paste } from './exts/markdown-engine/paste';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Text from '@tiptap/extension-text';
import SearchAndReplace from '@sereneinserenade/tiptap-search-and-replace';
import { LiteralTab } from './exts/literal-tab';
import Image from './exts/image';
import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import { dropFile } from './exts/drop-file';
import translations from '@/assets/locales/zh.json';

const extensions = [
  StarterKit.configure({
    heading: false,
    text: false,
    codeBlock: false,
    code: false,
    blockquote: false,
    link: false,
    document: false,
    paste: false,
  }),
  Paste,
  Document,
  Text,
  LiteralTab,
  TaskList,
  TaskItem.configure({
    nested: true,
  }),
  Table.configure({
    resizable: true,
  }),
  TableRow,
  TableHeader,
  TableCell,
  Image,
  SearchAndReplace.configure(),
  markdownEngine,
  Placeholder.configure({
    placeholder: translations.editor.tiptapPlaceholder,
  }),
  Link.extend({
    inclusive: false,
    addKeyboardShortcuts() {
      return {
        'Mod-k': () =>
          this.editor.chain().focus().toggleLink({ href: '' }).run(),
      };
    },
  }).configure({
    openOnClick: false,
    protocols: ['http', 'https', 'mailto'],
    HTMLAttributes: {
      target: '_blank',
      rel: 'noopener noreferrer nofollow',
      'tiptap-url': 'true',
    },
  }),
  heading.configure({ levels: [1, 2, 3] }),
];

export { extensions, dropFile };

export default function ({ extensions: optsExts, ...opts }) {
  const instance = new Editor({
    ...opts,
    extensions: [...extensions, ...(optsExts || [])],
  });

  return instance;
}
