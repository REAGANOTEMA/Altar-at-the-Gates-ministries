const envBase = (import.meta as any).env?.VITE_API_BASE_URL as string | undefined;
function resolveApiBase() {
  if (envBase && envBase.trim()) return envBase.replace(/\/$/, '');
  if (import.meta.env.DEV) return '/api';
  // Resolve from the loaded bundle so client-side routes cannot shift the API path.
  const apiRelativePath = ['..', 'api'].join('/');
  return new URL(apiRelativePath, import.meta.url).pathname.replace(/\/$/, '') || '/api';
}
export const API_BASE = resolveApiBase();

let useDirectPhpEndpoint: boolean | null = null;

function requestUrl(path: string): string {
  if (useDirectPhpEndpoint) {
    const [routePart, queryPart] = path.split('?');
    const base = `/api.php?__api_route=${encodeURIComponent(routePart || '/')}`;
    return queryPart ? `${base}&${queryPart}` : base;
  }
  return `${API_BASE}${path}`;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('altar_token');
  const headers: Record<string, string> = {
    'Accept': 'application/json',
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(requestUrl(path), { ...options, headers });
  const isJson = (res.headers.get('content-type') || '').toLowerCase().includes('application/json');
  if (res.status === 404 && !isJson && useDirectPhpEndpoint !== true && (envBase || '').trim() === '' && import.meta.env.PROD) {
    useDirectPhpEndpoint = true;
    return apiFetch<T>(path, options);
  }
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (res.ok && (data === null || !res.headers.get('content-type')?.includes('application/json'))) {
    throw new Error('The server returned an invalid API response. Please contact support.');
  }
  if (!res.ok) {
    const fallback = res.status === 503
      ? 'The service is temporarily unavailable. Please try again shortly.'
      : res.status >= 500
        ? 'The server could not complete this request. Please try again later.'
        : `Request failed (HTTP ${res.status}).`;
    const err: any = new Error(data?.message || fallback);
    err.status = res.status;
    err.errors = data?.errors;
    err.data = data;
    throw err;
  }
  return data as T;
}

export const api = {
  get: <T>(p: string) => apiFetch<T>(p),
  post: <T>(p: string, body?: any) => apiFetch<T>(p, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: <T>(p: string, body?: any) => apiFetch<T>(p, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(p: string, body?: any) => apiFetch<T>(p, { method: 'PATCH', body: JSON.stringify(body) }),
  del: <T>(p: string) => apiFetch<T>(p, { method: 'DELETE' }),
};