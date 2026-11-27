// note2 只有繁體中文一種語言。
// 仍然回傳 Promise，因為原本的元件都是 `await useTranslation()` 這樣用。
import zhTW from '@/assets/locales/zh.json';

export const useTranslation = async () => zhTW;
