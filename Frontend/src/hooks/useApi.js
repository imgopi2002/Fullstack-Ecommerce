import { useCallback, useEffect, useState } from 'react';
import { isCancel, parseApiError } from '../api/client.js';

/**
 * Runs `fetcher(signal)` whenever `deps` change, aborting stale requests.
 * Returns { data, loading, error, retry }.
 */
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    fetcher(controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err) => {
        if (isCancel(err)) return;
        setState({ data: null, loading: false, error: parseApiError(err) });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry };
}
