import { useEffect, useState } from 'react';
import { api } from '@/services/api';

export function useApi<T>(path: string, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.get<any>(path).then((res) => {
      if (!mounted) return;
      // accept {data:...} or direct
      const v = res?.data !== undefined ? res.data : res;
      setData((v ?? fallback) as T);
    }).catch((e) => { if (mounted) setError(e.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [path]);
  return { data, loading, error, setData };
}
