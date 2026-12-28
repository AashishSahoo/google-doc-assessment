import { useEffect, useState } from 'react';

const currentDoc = () => location.hash.match(/^#\/doc\/(\w+)/)?.[1];

export function useHashRoute() {
  const [docId, setDocId] = useState(currentDoc);
  useEffect(() => {
    const onHash = () => setDocId(currentDoc());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  return docId;
}
