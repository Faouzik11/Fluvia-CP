type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  const response = await fetch(path, {
    ...options,
    headers,
    body,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (response.status === 204) return undefined as T;

  const result = await response.json().catch(() => null) as { detail?: string } | T | null;
  if (!response.ok) {
    const message = result && typeof result === "object" && "detail" in result && typeof result.detail === "string"
      ? result.detail
      : `Permintaan gagal (${response.status}).`;
    throw new Error(message);
  }
  return result as T;
}
