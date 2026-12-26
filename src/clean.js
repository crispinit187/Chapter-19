// Takes emojis out of quoted messages so the pages stay calm.
export const clean = (s) => s.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]/gu, '').replace(/ {2,}/g, ' ').trim()
