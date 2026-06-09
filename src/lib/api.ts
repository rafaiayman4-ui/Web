const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:3000/api';

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  return { ...data, status: res.status };
}

export async function adminLogin(email: string, password: string) {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  
  if (res.success && res.data?.token) {
    localStorage.setItem('admin_token', res.data.token);
  }
  
  return res;
}

export function adminLogout() {
  localStorage.removeItem('admin_token');
}

export async function getMe() {
  return await apiFetch('/users/me');
}

export function isLoggedIn() {
  return typeof window !== 'undefined' && !!localStorage.getItem('admin_token');
}

export async function updateShopPlan(shopId: string, plan: string) {
  return await apiFetch(`/admin/shops/${shopId}/plan`, {
    method: 'PUT',
    body: JSON.stringify({ plan }),
  });
}

export async function deleteShop(shopId: string) {
  return await apiFetch(`/admin/shops/${shopId}`, {
    method: 'DELETE',
  });
}
