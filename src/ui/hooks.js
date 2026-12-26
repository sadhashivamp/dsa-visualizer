import { useEffect, useState } from 'react';
// localStorage can be blocked (private mode), so every call is guarded.
export const useStored = (k, init) => {
  const [v, set] = useState(() => { try { const s = localStorage.getItem('dryrun-' + k); return s ? JSON.parse(s) : init; } catch { return init; } });
  useEffect(() => { try { localStorage.setItem('dryrun-' + k, JSON.stringify(v)); } catch { /* not saved */ } }, [k, v]);
  return [v, set];
};
export const useRoute = () => {
  const get = () => window.location.hash.replace(/^#\/?/, '').split('/');
  const [r, set] = useState(get);
  useEffect(() => { const h = () => { set(get()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  return r;
};
