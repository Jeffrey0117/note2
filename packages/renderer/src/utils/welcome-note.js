// 第一次打開時放進去的那一則備忘錄。只放一次，刪掉就不會再出現。
const SEEDED_FLAG = 'note2-welcome';

const text = (value, marks) => ({
  type: 'text',
  text: value,
  ...(marks ? { marks: marks.map((type) => ({ type })) } : {}),
});
const paragraph = (...content) => ({ type: 'paragraph', content });
const task = (label, checked = false) => ({
  type: 'taskItem',
  attrs: { checked },
  content: [paragraph(text(label))],
});
const bullet = (...content) => ({
  type: 'listItem',
  content: [paragraph(...content)],
});

const welcomeNote = {
  title: '歡迎用 note2',
  content: {
    type: 'doc',
    content: [
      paragraph(text('就是一個備忘錄。打開就寫，寫了就存，不用登入。')),
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [text('三十秒學會')],
      },
      {
        type: 'taskList',
        content: [
          task('打開 note2', true),
          task('按 Ctrl + N 新增一則備忘錄'),
          task('第一行是標題，按 Enter 往下寫內容'),
          task('右上角那顆是核對清單，就是你現在看到的這種'),
          task('圖片直接貼上或拖進來'),
          task('把這則刪掉（右上角垃圾桶）'),
        ],
      },
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [text('順手的按鍵')],
      },
      {
        type: 'bulletList',
        content: [
          bullet(text('Ctrl + N', ['bold']), text('　新增備忘錄')),
          bullet(text('Ctrl + Shift + F', ['bold']), text('　新增資料夾')),
          bullet(text('Ctrl + F', ['bold']), text('　搜尋')),
          bullet(text('Ctrl + B / I / U', ['bold']), text('　粗體、斜體、底線')),
          bullet(text('# 加空白', ['bold']), text('　變標題')),
          bullet(text('- 加空白', ['bold']), text('　變項目符號')),
        ],
      },
      paragraph(text('備忘錄可以拖進資料夾，也可以按書籤釘在最上面。')),
    ],
  },
};

export async function seedWelcomeNote(noteStore) {
  if (localStorage.getItem(SEEDED_FLAG)) return;
  localStorage.setItem(SEEDED_FLAG, '1');
  if (noteStore.notes.length > 0) return;
  await noteStore.add(welcomeNote);
}
