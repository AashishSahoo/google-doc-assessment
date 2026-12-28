import { useEffect, useState } from 'react';

// Names of everyone currently in the document.
export function usePresence(provider) {
  const [people, setPeople] = useState([]);

  useEffect(() => {
    const { awareness } = provider;
    const update = () => setPeople([...new Set([...awareness.getStates().values()].map((s) => s.user?.name).filter(Boolean))]);
    update();
    awareness.on('change', update);
    return () => awareness.off('change', update);
  }, [provider]);

  return people;
}
