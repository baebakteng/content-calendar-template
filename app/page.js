'use client';
import { useEffect, useMemo, useState } from 'react';

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const pad = (n) => String(n).padStart(2, '0');
const ymd = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
// 인스타 timestamp(UTC) → 한국 날짜
const kstDate = (ts) => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' });
const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' });
const thumbOf = (m) => m.thumbnail_url || m.media_url;
const kindOf = (m) =>
  m.media_product_type === 'REELS' ? '릴스' : m.media_type === 'CAROUSEL_ALBUM' ? '캐러셀' : m.media_type === 'VIDEO' ? '영상' : '사진';

async function api(body) {
  const res = await fetch('/api/store', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || '저장하지 못했어요.');
  return json;
}

// 썸네일 이미지를 작게 줄여서 저장 (세로 9:16 기준 폭 360px)
function shrink(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 360 / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.75));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function Home() {
  const now = todayStr();
  const [ym, setYm] = useState(() => ({ y: +now.slice(0, 4), m: +now.slice(5, 7) - 1 }));
  const [media, setMedia] = useState([]);
  const [plans, setPlans] = useState([]);
  const [ad, setAd] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [day, setDay] = useState(null); // 선택한 날짜 (상세 시트)
  const [edit, setEdit] = useState(null); // 편집 중인 계획

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [m, s] = await Promise.all([
        fetch('/api/media').then((r) => r.json()),
        fetch('/api/store').then((r) => r.json()),
      ]);
      setMedia(m.media || []);
      setPlans(s.plans || []);
      setAd(s.ad || {});
      const errs = [m.error && `인스타 불러오기 실패: ${m.error}`, s.error && `저장소 오류: ${s.error}`].filter(Boolean);
      if (errs.length) setError(errs.join('\n'));
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const byDate = useMemo(() => {
    const map = {};
    for (const m of media) {
      const d = kstDate(m.timestamp);
      (map[d] ||= { posts: [], plans: [] }).posts.push(m);
    }
    for (const p of plans) (map[p.date] ||= { posts: [], plans: [] }).plans.push(p);
    for (const k in map) map[k].posts.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    return map;
  }, [media, plans]);

  const { y, m } = ym;
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const prefix = `${y}-${pad(m + 1)}`;

  const monthStats = useMemo(() => {
    const posts = media.filter((x) => kstDate(x.timestamp).startsWith(prefix));
    return {
      posts: posts.length,
      ads: posts.filter((x) => ad[x.id]).length,
      plans: plans.filter((p) => p.date.startsWith(prefix) && !p.done).length,
    };
  }, [media, plans, ad, prefix]);

  const move = (d) => setYm(({ y, m }) => {
    const t = new Date(y, m + d, 1);
    return { y: t.getFullYear(), m: t.getMonth() };
  });

  async function toggleAd(id) {
    const value = !ad[id];
    setAd((a) => { const n = { ...a }; if (value) n[id] = true; else delete n[id]; return n; });
    try { await api({ action: 'setAd', mediaId: id, value }); } catch (e) { setError(e.message); }
  }

  async function savePlan(input) {
    const { _new, ...plan } = input;
    await api({ action: 'savePlan', plan });
    setPlans((ps) => [...ps.filter((p) => p.id !== plan.id), plan]);
    setEdit(null);
  }
  async function removePlan(id) {
    await api({ action: 'deletePlan', id });
    setPlans((ps) => ps.filter((p) => p.id !== id));
    setEdit(null);
  }

  const newPlan = (date) => setEdit({ id: String(Date.now()), date: date || now, title: '', memo: '', isAd: false, done: false, image: '', _new: true });

  return (
    <main className="wrap">
      <div className="top">
        <button className="navbtn" onClick={() => move(-1)} aria-label="이전 달">‹</button>
        <h1 className="month">{y}년 {m + 1}월</h1>
        <button className="navbtn dark" onClick={() => move(1)} aria-label="다음 달">›</button>
        <button className="addbtn" onClick={() => newPlan()}>+ 업로드 계획 추가</button>
      </div>

      <div className="stats">
        <span>업로드 <b>{monthStats.posts}</b></span>
        <span>광고 <b>{monthStats.ads}</b></span>
        <span>남은 계획 <b>{monthStats.plans}</b></span>
        <button className="chip" onClick={load} style={{ marginLeft: 'auto' }}>{loading ? '불러오는 중…' : '새로고침'}</button>
      </div>

      {error && <p className="msg" style={{ whiteSpace: 'pre-line' }}>{error}</p>}

      <div className="dow">{DOW.map((d) => <div key={d}>{d}</div>)}</div>
      <div className="grid">
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} className="cell empty" />;
          const date = ymd(y, m, d);
          const info = byDate[date] || { posts: [], plans: [] };
          const post = info.posts[0];
          const plan = !post && info.plans[0];
          const isAd = post ? info.posts.some((p) => ad[p.id]) : plan?.isAd;
          return (
            <button key={date} className={`cell ${post ? 'has' : ''} ${date === now ? 'today' : ''}`} onClick={() => setDay(date)}>
              {post && <img src={thumbOf(post)} alt="" loading="lazy" referrerPolicy="no-referrer" />}
              {plan && (plan.image
                ? <img src={plan.image} alt="" style={{ opacity: 0.5 }} />
                : <div className="plan" />)}
              {plan && <span className="badge pbadge">계획</span>}
              {isAd && <span className="badge">광고</span>}
              {post && info.posts.length > 1 && <span className="count">+{info.posts.length - 1}</span>}
              <span className="num">{d}</span>
              {plan && plan.title && <span className="ptitle">{plan.title}</span>}
            </button>
          );
        })}
      </div>

      {day && !edit && (
        <DaySheet
          date={day}
          info={byDate[day] || { posts: [], plans: [] }}
          ad={ad}
          onToggleAd={toggleAd}
          onEdit={(p) => setEdit(p)}
          onAdd={() => newPlan(day)}
          onClose={() => setDay(null)}
        />
      )}
      {edit && <PlanSheet plan={edit} onSave={savePlan} onDelete={removePlan} onClose={() => setEdit(null)} />}
    </main>
  );
}

function DaySheet({ date, info, ad, onToggleAd, onEdit, onAdd, onClose }) {
  const [, mm, dd] = date.split('-');
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <h2>{+mm}월 {+dd}일</h2>
        {info.posts.length > 0 && <p className="section">올린 게시물</p>}
        {info.posts.map((p) => (
          <div className="row" key={p.id}>
            <img src={thumbOf(p)} alt="" referrerPolicy="no-referrer" />
            <div className="txt">
              <small>{kindOf(p)} · {new Date(p.timestamp).toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit' })}</small>
              <div className="cap">{p.caption || '(캡션 없음)'}</div>
              <a className="link" href={p.permalink} target="_blank" rel="noreferrer">인스타에서 보기 ↗</a>
            </div>
            <button className={`chip ${ad[p.id] ? 'on' : ''}`} onClick={() => onToggleAd(p.id)}>광고</button>
          </div>
        ))}
        {info.plans.length > 0 && <p className="section">업로드 계획</p>}
        {info.plans.map((p) => (
          <div className="row" key={p.id} onClick={() => onEdit(p)} style={{ cursor: 'pointer' }}>
            {p.image ? <img src={p.image} alt="" /> : <div className="ph" />}
            <div className="txt">
              <small>{p.done ? '완료' : '예정'}{p.isAd ? ' · 광고' : ''}</small>
              <div className="cap">{p.title || '(제목 없음)'}</div>
              {p.memo && <small className="cap">{p.memo}</small>}
            </div>
            <span className="chip">편집</span>
          </div>
        ))}
        {info.posts.length === 0 && info.plans.length === 0 && <p className="msg info">아직 아무것도 없어요.</p>}
        <div className="actions">
          <button className="primary" onClick={onAdd}>+ 이 날짜에 계획 추가</button>
          <button className="ghost" onClick={onClose}>닫기</button>
        </div>
      </div>
    </div>
  );
}

function PlanSheet({ plan, onSave, onDelete, onClose }) {
  const [p, setP] = useState(plan);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function pick(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try { setP({ ...p, image: await shrink(f) }); } catch { setErr('이미지를 읽지 못했어요.'); }
  }
  async function run(fn) {
    setBusy(true); setErr('');
    try { await fn(); } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  return (
    <div className="sheet-bg" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); run(() => onSave(p)); }}>
        <h2>업로드 계획</h2>
        <label className="field"><span>날짜</span><input type="date" value={p.date} onChange={set('date')} required /></label>
        <label className="field"><span>제목 (썸네일 훅 문구)</span><input type="text" value={p.title} onChange={set('title')} placeholder="예: 이번 주 루틴 브이로그" /></label>
        <label className="field"><span>메모</span><textarea rows={3} value={p.memo} onChange={set('memo')} placeholder="촬영 아이디어, 음악, 캡션 초안…" /></label>
        <label className="check"><input type="checkbox" checked={p.isAd} onChange={set('isAd')} /> 광고 콘텐츠</label>
        <label className="check"><input type="checkbox" checked={p.done} onChange={set('done')} /> 업로드 완료</label>
        <label className="field">
          <span>썸네일 이미지 (선택)</span>
          <input type="file" accept="image/*" onChange={pick} />
          {p.image && <img className="preview" src={p.image} alt="" />}
          {p.image && <button type="button" className="link" style={{ border: 0, background: 'none', padding: '6px 0' }} onClick={() => setP({ ...p, image: '' })}>이미지 빼기</button>}
        </label>
        {err && <p className="msg">{err}</p>}
        <div className="actions">
          <button className="primary" type="submit" disabled={busy}>{busy ? '저장 중…' : '저장'}</button>
          <button className="ghost" type="button" onClick={onClose}>취소</button>
        </div>
        {!plan._new && (
          <div className="actions">
            <button type="button" className="ghost danger" disabled={busy}
              onClick={() => { if (confirmDelete()) run(() => onDelete(p.id)); }}>이 계획 삭제</button>
          </div>
        )}
      </form>
    </div>
  );
}

function confirmDelete() {
  return window.confirm('이 계획을 삭제할까요?');
}
