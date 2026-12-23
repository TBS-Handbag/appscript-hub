/** Mã đăng nhập trong link bot gửi; dán cả tin nhắn, chỉ link hay chỉ mã đều được. */
export const loginToken = (text: string) => /(?:[?&]login=|^\s*)([\w-]{43})(?![\w-])/.exec(text)?.[1] ?? null;
