import { useCallback, useEffect, useState } from 'react';

const changeKey = 'sweety-journal-changed';

export function useJournalRefresh() {
  const [revision, setRevision] = useState(0);
  const update = useCallback(() => setRevision((value) => value + 1), []);
  const refresh = useCallback(() => {
    update();
    // Broadcast a signal only. Reading values and account details stay off storage.
    try {
      localStorage.setItem(changeKey, `${Date.now()}-${Math.random()}`);
    } catch {
      // Browsers that block storage still refresh this tab normally.
    }
  }, [update]);

  useEffect(() => {
    const visibleUpdate = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) update();
    };
    const changed = (event) => {
      if (event.key === changeKey) visibleUpdate();
    };
    window.addEventListener('focus', visibleUpdate);
    window.addEventListener('online', visibleUpdate);
    window.addEventListener('storage', changed);
    document.addEventListener('visibilitychange', visibleUpdate);
    const timer = window.setInterval(visibleUpdate, 60000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', visibleUpdate);
      window.removeEventListener('online', visibleUpdate);
      window.removeEventListener('storage', changed);
      document.removeEventListener('visibilitychange', visibleUpdate);
    };
  }, [update]);

  return { revision, refresh };
}
