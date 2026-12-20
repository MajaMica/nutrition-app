import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL;

async function getToken(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session?.access_token) {
    throw new Error("Sesija je istekla. Prijavite se ponovo.");
  }

  return data.session.access_token;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL nije konfigurisan.");
  }

  const headers = new Headers(options.headers);

  if (authenticated) {
    headers.set("Authorization", `Bearer ${await getToken()}`);
  }

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || `API error: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path);
}

export function apiGetAuth<T>(path: string): Promise<T> {
  return request<T>(path, {}, true);
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return request<T>(
    path,
    { method: "POST", body: JSON.stringify(body) },
    true
  );
}

export function apiPut<T>(path: string, body: unknown): Promise<T> {
  return request<T>(
    path,
    { method: "PUT", body: JSON.stringify(body) },
    true
  );
}

export function apiDelete(path: string): Promise<void> {
  return request<void>(path, { method: "DELETE" }, true);
}
