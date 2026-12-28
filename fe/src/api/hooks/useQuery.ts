import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiState } from '../types';

/**
 * 조회 훅. key 가 바뀌면 다시 조회하고, 늦게 온 이전 응답은 버린다.
 *
 * @param key 조회 조건을 나타내는 문자열. null 이면 조회하지 않는다.
 * @param keepPrevious 조건이 바뀌는 동안 이전 결과를 남겨 둘지 여부
 */
export function useQuery<T>(key: string | null, load: () => Promise<T>, keepPrevious = false) {
  const [state, setState] = useState<ApiState<T>>({ data: null, loading: key !== null, error: null });
  const loadRef = useRef(load);
  loadRef.current = load;
  const requestRef = useRef(0);

  const refetch = useCallback(async () => {
    const request = ++requestRef.current;
    setState((prev) => ({ data: prev.data, loading: true, error: null }));
    try {
      const data = await loadRef.current();
      if (request === requestRef.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (request !== requestRef.current) return;
      setState({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        errorStatus: (error as { statusCode?: number })?.statusCode
      });
    }
  }, []);

  useEffect(() => {
    if (key === null) return;
    if (!keepPrevious) setState({ data: null, loading: true, error: null });
    void refetch();
    return () => { requestRef.current += 1; };
  }, [key, keepPrevious, refetch]);

  return { ...state, refetch };
}
