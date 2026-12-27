import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const signup = mode === 'register';

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      onLogin((await api('/auth/' + mode, { method: 'POST', body })).token);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <main className="auth">
      <h1>TaskNest</h1>
      <p>Your team’s work, in one place.</p>
      <form onSubmit={submit}>
        {signup && <input name="name" placeholder="Your name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={signup ? 8 : undefined} required />
        {signup && <>
          <input name="teamName" placeholder="New team name" />
          <input name="code" placeholder="Or an invite code" />
        </>}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{signup ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="link" onClick={() => { setMode(signup ? 'login' : 'register'); setError(''); }}>
        {signup ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  );
}
