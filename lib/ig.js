// 인스타그램 API 호출
import { getValue, setValue } from './store';

const VERSION = 'v23.0';
const FIELDS =
  'id,caption,media_type,media_product_type,thumbnail_url,media_url,timestamp,permalink';

// 갱신된 토큰이 저장돼 있으면 그걸, 아니면 환경변수 토큰을 씀
export async function getToken() {
  let saved = null;
  try {
    saved = await getValue('ig_token');
  } catch {}
  return saved || process.env.IG_ACCESS_TOKEN;
}

async function fetchAll(firstUrl, maxPages = 6) {
  const items = [];
  let next = firstUrl;
  for (let i = 0; next && i < maxPages; i++) {
    const res = await fetch(next, { cache: 'no-store' });
    const json = await res.json();
    if (!res.ok || json.error) {
      throw new Error(json.error?.message || `HTTP ${res.status}`);
    }
    items.push(...(json.data || []));
    next = json.paging?.next;
  }
  return items;
}

// 토큰 종류에 따라 호출 주소가 달라서, 두 가지 방식을 차례로 시도
export async function getMedia() {
  const token = await getToken();
  if (!token) throw new Error('IG_ACCESS_TOKEN이 설정되지 않았어요.');
  const igUserId = process.env.IG_USER_ID;
  const attempts = [
    `https://graph.instagram.com/${VERSION}/me/media?fields=${FIELDS}&limit=100&access_token=${encodeURIComponent(token)}`,
  ];
  if (igUserId) {
    attempts.push(
      `https://graph.facebook.com/${VERSION}/${igUserId}/media?fields=${FIELDS}&limit=100&access_token=${encodeURIComponent(token)}`
    );
  }
  const errors = [];
  for (const url of attempts) {
    try {
      return await fetchAll(url);
    } catch (e) {
      errors.push(e.message);
    }
  }
  throw new Error(errors.join(' / '));
}

// Instagram 로그인 방식 토큰(60일짜리)만 갱신 가능. 만료 없는 토큰이면 실패해도 문제없음.
export async function refreshToken() {
  const token = await getToken();
  const res = await fetch(
    `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
    { cache: 'no-store' }
  );
  const json = await res.json();
  if (!res.ok || !json.access_token) {
    return { refreshed: false, reason: json.error?.message || 'refresh not supported' };
  }
  await setValue('ig_token', json.access_token);
  return { refreshed: true, expiresInDays: Math.round((json.expires_in || 0) / 86400) };
}
