import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useCollaboration } from './useCollaboration.js';
import DocumentTitle from './DocumentTitle.jsx';
import SharePanel from './SharePanel.jsx';
import DownloadOriginal from './DownloadOriginal.jsx';
import EditorBody from './EditorBody.jsx';

export default function EditorPage({ id, user }) {
  const [meta, setMeta] = useState(null);
  const [loadError, setLoadError] = useState('');
  const { live, status, denied } = useCollaboration(id);
  const error = denied || loadError;

  useEffect(() => {
    api(`/docs/${id}`).then(setMeta, (e) => setLoadError(e.message));
  }, [id]);

  if (error)
    return (
      <p role="alert">
        {error} <a href="#/">Back to documents</a>
      </p>
    );
  if (!meta || !live || !status.synced)
    return <p role="status">{status.online ? 'Loading document…' : 'Cannot reach the server. Retrying…'}</p>;

  return (
    <>
      <DocumentTitle meta={meta} onSaved={setMeta} />
      <p className="muted" role="status">
        {!status.online ? 'Offline. Your edits will sync when you reconnect.' : status.pending ? 'Saving…' : 'Saved'}
      </p>
      {meta.isOwner ? <SharePanel meta={meta} onChange={setMeta} /> : <p className="muted">Shared by {meta.owner}</p>}
      {meta.originalName && <DownloadOriginal meta={meta} />}
      <EditorBody key={live.ydoc.guid} live={live} user={user} />
    </>
  );
}
