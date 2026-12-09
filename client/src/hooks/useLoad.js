import { useEffect, useState } from 'react';
export function useLoad(loader, dependencies, key = '') {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: '',
    key,
    updatedAt: null,
  });
  useEffect(() => {
    let active = true;
    setState((previous) => ({
      ...previous,
      data: previous.key === key ? previous.data : null,
      updatedAt: previous.key === key ? previous.updatedAt : null,
      loading: true,
      error: '',
      key,
    }));
    loader()
      .then((data) => {
        if (active)
          setState({
            data,
            loading: false,
            error: '',
            key,
            updatedAt: new Date(),
          });
      })
      .catch((error) => {
        if (active)
          setState((previous) => ({
            ...previous,
            loading: false,
            error: error.message,
          }));
      });
    return () => {
      active = false;
    };
    // Callers provide explicit request keys; stale responses cannot replace newer data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  return state.key === key
    ? state
    : { data: null, loading: true, error: '', updatedAt: null };
}
