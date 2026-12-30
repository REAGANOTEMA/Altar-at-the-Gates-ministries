const envBase = (import.meta as any).env?.VITE_API_BASE_URL as string | undefined;

function resolveApiBase(): string {
  const configured = (envBase || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  if (import.meta.env.DEV) return '/api';
  return '/api.php?__api_route=';
}

export const API_BASE = resolveApiBase();

export function apiUrl(path: string): string {
  if (API_BASE.includes('__api_route=')) {
    const [routePart, queryPart = ''] = path.split('?');
    const base = `${API_BASE}${encodeURIComponent(routePart || '/')}`;
    return queryPart ? `${base}&${queryPart}` : base;
  }
  return `${API_BASE}${path}`;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('altar_token');
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(apiUrl(path), { ...options, headers });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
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
  if (data === null || !res.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    throw new Error('The server returned an invalid API response. Please contact support.');
  }
  return data as T;
}

export async function apiBlob(path: string): Promise<{ blob: Blob; contentType: string }> {
  const token = localStorage.getItem('altar_token');
  const headers: Record<string, string> = { Accept: '*/*' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(apiUrl(path), { headers });
  if (!res.ok) {
    let data: any = null;
    try { data = await res.json(); } catch { data = null; }
    const err: any = new Error(data?.message || (res.status === 404 ? 'File not found.' : `Download failed (HTTP ${res.status}).`));
    err.status = res.status;
    throw err;
  }
  const contentType = res.headers.get('content-type') || 'application/octet-stream';
  const blob = await res.blob();
  return { blob, contentType };
}

export const api = {
  get: <T>(p: string) => apiFetch<T>(p),
  post: <T>(p: string, body?: any) => apiFetch<T>(p, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: <T>(p: string, body?: any) => apiFetch<T>(p, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(p: string, body?: any) => apiFetch<T>(p, { method: 'PATCH', body: JSON.stringify(body) }),
  del: <T>(p: string) => apiFetch<T>(p, { method: 'DELETE' }),
};
