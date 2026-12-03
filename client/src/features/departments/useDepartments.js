import { useCallback, useEffect, useState } from 'react';
import { departmentApi } from './departmentApi';

/**
 * State and logic for the departments list. Components only render what this returns.
 * Other features reuse it too (e.g. the department dropdown in the student form).
 */
export function useDepartments() {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    departmentApi
      .list({ signal: controller.signal })
      .then((result) => {
        setDepartments(result);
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

    // Cancel the request if the component unmounts or reloads before it finishes.
    return () => controller.abort();
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const createDepartment = useCallback(
    async (values) => {
      await departmentApi.create(values);
      reload();
    },
    [reload],
  );

  const updateDepartment = useCallback(
    async (id, values) => {
      await departmentApi.update(id, values);
      reload();
    },
    [reload],
  );

  const deleteDepartment = useCallback(
    async (id) => {
      await departmentApi.remove(id);
      reload();
    },
    [reload],
  );

  return {
    departments,
    isLoading,
    error,
    reload,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
}
