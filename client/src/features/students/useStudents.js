import { useCallback, useEffect, useState } from 'react';
import { studentApi } from './studentApi';

const EMPTY_PAGE = { items: [], page: 1, pageSize: 10, totalCount: 0, totalPages: 0 };

/**
 * Loads one page of students for the given filters and exposes the actions.
 * Every action reloads the current page, so the table always matches the server.
 */
export function useStudents({ search, departmentId, status, page, pageSize }) {
  const [result, setResult] = useState(EMPTY_PAGE);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Loading = the last finished request is not the one we are asking for now.
  // Derived from state instead of a separate isLoading flag set inside the effect.
  const requestKey = JSON.stringify({ search, departmentId, status, page, pageSize, reloadKey });
  const [finishedKey, setFinishedKey] = useState(null);
  const isLoading = finishedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    studentApi
      .search({ search, departmentId, status, page, pageSize }, { signal: controller.signal })
      .then((pageResult) => {
        setResult(pageResult);
        setError(null);
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') {
          setError(loadError);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setFinishedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [search, departmentId, status, page, pageSize, reloadKey, requestKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  /** Wraps an API call so that, when it succeeds, the list reloads. */
  const withReload = useCallback(
    (apiCall) =>
      async (...args) => {
        const response = await apiCall(...args);
        reload();
        return response;
      },
    [reload],
  );

  return {
    ...result,
    isLoading,
    error,
    reload,
    createStudent: withReload(studentApi.create),
    updateStudent: withReload(studentApi.update),
    deleteStudent: withReload(studentApi.remove),
    promoteStudent: withReload(studentApi.promote),
    suspendStudent: withReload(studentApi.suspend),
    reactivateStudent: withReload(studentApi.reactivate),
    graduateStudent: withReload(studentApi.graduate),
  };
}
