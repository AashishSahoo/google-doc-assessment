import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import DocumentSection from './DocumentSection.jsx';
import Icon from '../../components/Icon.jsx';

export default function DocumentListPage() {
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = () => {
    setError('');
    api('/docs').then(setDocs, (e) => setError(e.message));
  };
  useEffect(load, []);

  async function open(label, request) {
    setBusy(label);
    setError('');
    try {
      location.hash = `#/doc/${(await request()).id}`;
    } catch (e) {
      setError(e.message);
      setBusy('');
    }
  }

  function importFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    open('Importing…', () => api('/import', { method: 'POST', form }));
  }

  return (
    <>
      <div className="row">
        <button disabled={!!busy} onClick={() => open('Creating…', () => api('/docs', { method: 'POST', body: {} }))}>
          <Icon name="plus" /> New document
        </button>
        <label className="upload">
          <Icon name="upload" /> Import file
          <input type="file" accept=".txt,.md,.docx" onChange={importFile} disabled={!!busy} />
        </label>
        <span className="muted">.txt, .md, .docx · max 2 MB</span>
        {busy && <span role="status">{busy}</span>}
      </div>
      {error && (
        <p role="alert">
          {error} <button onClick={load}>Retry</button>
        </p>
      )}
      {!docs && !error && <p role="status">Loading documents…</p>}
      {docs && (
        <>
          <DocumentSection title="My documents" docs={docs.owned} empty="No documents yet. Create one or import a file." />
          <DocumentSection title="Shared with me" docs={docs.shared} empty="Nothing has been shared with you yet." />
        </>
      )}
    </>
  );
}
