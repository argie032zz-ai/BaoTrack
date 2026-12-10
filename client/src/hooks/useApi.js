import { useCallback, useEffect, useState } from "react";

const EMPTY_PARAMS = [];

export default function useApi(
  apiFunction,
  {
    immediate = false,
    initialData = null,
    params = EMPTY_PARAMS,
  } = {}
) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true);
        setError(null);

        const result = await apiFunction(...args);
        setData(result);

        return result;
      } catch (err) {
        setError(err.message || "Something went wrong.");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction]
  );

  const refetch = useCallback(() => {
    return execute(...params);
  }, [execute, params]);

  useEffect(() => {
    if (!immediate) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await apiFunction(...params);

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [immediate, apiFunction, params]);

  return {
    data,
    setData,
    loading,
    error,
    execute,
    refetch,
  };
}
