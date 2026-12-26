import { useCallback, useEffect, useRef, useState } from 'react';

// useFetch(fetcher, deps): fetcher is a function returning a promise, e.g. patientService.overview
export function useFetch(fetcher, deps = []) {
  const [state, set] = useState({ data: null, error: null, loading: true });
  const fn = useRef(fetcher); fn.current = fetcher;
  const seq = useRef(0);

  const load = useCallback(() => {
    const mine = ++seq.current;
    set((s) => ({ ...s, loading: true }));
    fn.current()
      .then((data) => mine === seq.current && set({ data, error: null, loading: false }))
      .catch((error) => mine === seq.current && set({ data: null, error, loading: false }));
  }, []);

  useEffect(load, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload: load };
}
