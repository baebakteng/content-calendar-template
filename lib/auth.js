// 비밀번호 쿠키 값 = APP_PASSWORD의 SHA-256 (Edge/Node 둘 다 동작)
export async function passwordHash(pw) {
  const data = new TextEncoder().encode(`content-calendar:${pw}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
export const COOKIE = 'cc_auth';
