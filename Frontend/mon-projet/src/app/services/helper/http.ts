// http.ts
import { tokenStore } from "./tokenStorage";

export const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3500";

export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = tokenStore.get();

  const headers = new Headers(options.headers);
  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const text = await res.text();

  let data: any;
  let invalidJson = false;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    invalidJson = true;
  }

  if (
    res.status === 401 &&
    typeof window !== "undefined" &&
    !path.startsWith("/authentication")
  ) {
    tokenStore.clear();
    window.location.href = "/login";
  }

  if (!res.ok) {
    const message =
      res.status === 403
        ? "You do not have permission to do this."
        : Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message ?? `Request failed (${res.status})`;
    throw new Error(message);
  }

  if (invalidJson) throw new Error("Server returned an invalid JSON response");

  return data as T;
}