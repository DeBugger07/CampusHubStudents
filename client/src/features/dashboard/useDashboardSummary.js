import { useCallback, useEffect, useState } from 'react';
import { dashboardApi } from './dashboardApi';

export function useDashboardSummary() {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    dashboardApi
      .getSummary({ signal: controller.signal })
      .then((result) => {
        setSummary(result);
        setError(null);
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') {
          setError(loadError);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { summary, isLoading, error, reload };
}
