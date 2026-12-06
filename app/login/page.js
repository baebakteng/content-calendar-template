'use client';
import { useState } from 'react';

export default function Login() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  async function submit(e) {
    e.preventDefault();
    setErr('');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) window.location.href = '/';
    else setErr('비밀번호가 맞지 않아요.');
  }
  return (
    <main className="login">
      <form onSubmit={submit}>
        <h1>콘텐츠 캘린더</h1>
        <label className="field">
          <span>비밀번호</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus
            autoComplete="current-password"
            style={{ width: '100%', border: '1.5px solid #e6e6e6', borderRadius: 12, padding: 12 }} />
        </label>
        {err && <p className="msg">{err}</p>}
        <div className="actions"><button className="primary" type="submit">들어가기</button></div>
      </form>
    </main>
  );
}
