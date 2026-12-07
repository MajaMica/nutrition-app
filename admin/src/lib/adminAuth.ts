const API_URL = import.meta.env.VITE_API_URL;

export async function verifyAdminAccess(
  accessToken: string,
  signal?: AbortSignal
): Promise<boolean> {
  const response = await fetch(`${API_URL}/admin/test`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
    signal,
  });

  if (response.status === 401 || response.status === 403) {
    return false;
  }

  if (!response.ok) {
    throw new Error("Admin verification failed");
  }

  return true;
}
