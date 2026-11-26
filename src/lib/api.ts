import type {
  AnimationConfig,
  AuthUser,
  BackgroundConfig,
  GalleryImage,
  MindMapNode,
  MindMapPayload,
  SiteSettings,
} from '../types/mindmap';

// Auth bearer token stays strictly in JS memory (never localStorage/sessionStorage)
let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (inMemoryAuthToken) {
    headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Yêu cầu thất bại (${res.status})`);
  }
  return data as T;
}

export async function getSetupStatus(): Promise<{
  adminConfigured: boolean;
  hasEnvSecret: boolean;
}> {
  return apiFetch('/api/auth/setup-status');
}

export async function setupAdminNote(note: string): Promise<{ ok: boolean; message: string }> {
  return apiFetch('/api/auth/setup-admin', {
    method: 'POST',
    body: JSON.stringify({ note }),
  });
}

export async function loginUser(
  name: string,
  note: string
): Promise<{ user: AuthUser; token: string }> {
  const result = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ name, note }),
  });
  setAuthToken(result.token);
  return result;
}

export async function getCurrentUser(): Promise<{ user: AuthUser } | null> {
  try {
    return await apiFetch<{ user: AuthUser }>('/api/auth/me');
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } finally {
    setAuthToken(null);
  }
}

export async function fetchMindMapData(): Promise<MindMapPayload> {
  return apiFetch('/api/mindmap');
}

export async function fetchAdminOverview(): Promise<{
  stats: {
    branchCount: number;
    subNodeCount: number;
    imageCount: number;
    backgroundCount: number;
  };
  recentUsers: { id: string; name: string; role: string; lastLoginAt: string }[];
}> {
  return apiFetch('/api/admin/overview');
}

export async function createMindMapNode(
  input: Partial<MindMapNode> & { title: string; content: string }
): Promise<{ node: MindMapNode }> {
  return apiFetch('/api/admin/nodes', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateMindMapNode(
  id: string,
  patch: Partial<MindMapNode>
): Promise<{ node: MindMapNode }> {
  return apiFetch(`/api/admin/nodes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
}

export async function reorderMindMapNodes(
  items: { id: string; order: number }[]
): Promise<{ ok: boolean }> {
  return apiFetch('/api/admin/nodes-reorder', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  });
}

export async function deleteMindMapNode(id: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/admin/nodes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function addGalleryImage(input: {
  title: string;
  url: string;
  altText: string;
  category: string;
}): Promise<{ image: GalleryImage }> {
  return apiFetch('/api/admin/images', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function uploadGalleryImage(input: {
  title: string;
  altText: string;
  category: string;
  dataUrl: string;
}): Promise<{ image: GalleryImage }> {
  return apiFetch('/api/admin/images/upload', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function deleteGalleryImage(id: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/admin/images/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function saveAdminSettings(payload: {
  settings?: Partial<SiteSettings>;
  backgrounds?: Partial<BackgroundConfig>[];
  animations?: Partial<AnimationConfig>[];
}): Promise<MindMapPayload> {
  return apiFetch('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function resetDefaultCurriculum(): Promise<MindMapPayload> {
  return apiFetch('/api/admin/reset-defaults', {
    method: 'POST',
  });
}
