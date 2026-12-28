import { useState } from 'react';
import { api } from '../../lib/api.js';
import Icon from '../../components/Icon.jsx';

export default function SharePanel({ meta, onChange }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      onChange(await api(`/docs/${meta.id}`));
      setEmail('');
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  return (
    <details>
      <summary><Icon name="users" /> Share ({meta.sharedWith.length})</summary>
      <form className="row" onSubmit={(e) => (e.preventDefault(), run(() => api(`/docs/${meta.id}/share`, { method: 'POST', body: { email } })))}>
        <input type="email" required placeholder="bob@demo.test" aria-label="Email to share with"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <button disabled={busy}>{busy ? 'Working…' : 'Give access'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {meta.sharedWith.length === 0 && <p className="muted">Only you can open this document.</p>}
      <ul>
        {meta.sharedWith.map((person) => (
          <li key={person}>
            {person}{' '}
            <button disabled={busy} onClick={() => run(() => api(`/docs/${meta.id}/share/${encodeURIComponent(person)}`, { method: 'DELETE' }))}>
              <Icon name="trash" size={15} /> Remove
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
