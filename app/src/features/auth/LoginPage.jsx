import { useState } from 'react';
import { api } from '../../lib/api.js';
import Icon from '../../components/Icon.jsx';

export default function LoginPage({ onLogin }) {
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(event.target));
      onLogin(await api(registering ? '/register' : '/login', { method: 'POST', body }));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <span className="logo big"><Icon name="logo" size={26} /></span>
      <h1>{registering ? 'Create account' : 'Collab Docs'}</h1>
      <form onSubmit={submit}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password{registering && ' (at least 8 characters)'}
          <input name="password" type="password" required minLength={registering ? 8 : undefined} maxLength={72}
            autoComplete={registering ? 'new-password' : 'current-password'} />
        </label>
        <button disabled={busy}>
          {busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <p className="muted">
        {registering ? 'Already have an account?' : 'New here?'}{' '}
        <button type="button" className="link" disabled={busy}
          onClick={() => (setRegistering(!registering), setError(''))}>
          {registering ? 'Sign in' : 'Create an account'}
        </button>
      </p>
      {!registering && <p className="muted">Demo accounts: alice, bob, carol @demo.test (password in the README).</p>}
    </main>
  );
}
