import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../lib/api';

/**
 * Runs an async fetcher whenever the provided dependencies change.
 * The latest fetcher is always used, so inline closures are safe.
 */
export default function useFetch(fetcher, dependencies = []) {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(() => fetcherRef.current())
      .then((result) => {
        if (!active) return;
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err));
        setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, tick]);

  const refetch = useCallback(() => setTick((value) => value + 1), []);

  return { data, loading, error, refetch, setData };
}
