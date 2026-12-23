/** Mã đăng nhập bot gửi: gõ tay 8 ký tự, dán cả tin nhắn hay dán link đều được. Server tự sửa ký tự dễ nhầm (O/0, I/1). */
export const loginToken = (text: string) =>
  (/[?&]login=([\w-]+)/.exec(text)?.[1] ?? /^[0-9a-z]{8}$/i.exec(text.replace(/[\s-]/g, ""))?.[0]) || null;
