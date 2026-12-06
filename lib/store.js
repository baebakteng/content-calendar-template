// 데이터 저장소: Vercel(Upstash Redis)이 연결돼 있으면 Redis, 아니면 내 컴퓨터의 .data/store.json
import { Redis } from '@upstash/redis';
import { promises as fs } from 'fs';
import path from 'path';

// Upstash 연결 시 생기는 환경변수 이름이 접두어에 따라 달라서(KV_, STORAGE_ 등) 자동으로 찾음
const findEnv = (suffix) =>
  Object.entries(process.env).find(([k, v]) => k.endsWith(suffix) && !k.includes('READ_ONLY') && v)?.[1];
const url =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || findEnv('_REST_API_URL');
const token =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || findEnv('_REST_API_TOKEN');
const redis = url && token ? new Redis({ url, token }) : null;

const FILE = path.join(process.cwd(), '.data', 'store.json');

async function readFile() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    return { plans: {}, ad: {}, kv: {} };
  }
}
async function writeFile(data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data));
}

function parse(v) {
  if (v == null) return null;
  return typeof v === 'string' ? JSON.parse(v) : v;
}

export async function getAll() {
  if (redis) {
    const [plans, ad] = await Promise.all([redis.hgetall('plans'), redis.hgetall('ad')]);
    return {
      plans: Object.values(plans || {}).map(parse),
      ad: Object.fromEntries(Object.keys(ad || {}).map((k) => [k, true])),
    };
  }
  const d = await readFile();
  return { plans: Object.values(d.plans), ad: d.ad };
}

export async function savePlan(plan) {
  if (redis) return redis.hset('plans', { [plan.id]: JSON.stringify(plan) });
  const d = await readFile();
  d.plans[plan.id] = plan;
  await writeFile(d);
}

export async function deletePlan(id) {
  if (redis) return redis.hdel('plans', id);
  const d = await readFile();
  delete d.plans[id];
  await writeFile(d);
}

export async function setAd(mediaId, value) {
  if (redis) return value ? redis.hset('ad', { [mediaId]: 1 }) : redis.hdel('ad', mediaId);
  const d = await readFile();
  if (value) d.ad[mediaId] = true;
  else delete d.ad[mediaId];
  await writeFile(d);
}

export async function getValue(key) {
  if (redis) return redis.get(key);
  const d = await readFile();
  return d.kv?.[key] ?? null;
}

export async function setValue(key, value) {
  if (redis) return redis.set(key, value);
  const d = await readFile();
  d.kv = d.kv || {};
  d.kv[key] = value;
  await writeFile(d);
}
