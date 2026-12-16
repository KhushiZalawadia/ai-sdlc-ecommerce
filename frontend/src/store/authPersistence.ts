import { isLoginResponse, type LoginResponse } from "../api/authApi";

const authStorageKey = "kartly.auth.user";

export function readStoredAuthUser(): LoginResponse | null {
  if (typeof window === "undefined") {
    return null;
  }

  const serialized = window.localStorage.getItem(authStorageKey);
  if (serialized === null) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    window.localStorage.removeItem(authStorageKey);
    return null;
  }

  if (!isLoginResponse(parsed)) {
    window.localStorage.removeItem(authStorageKey);
    return null;
  }

  return parsed;
}

export function writeStoredAuthUser(user: LoginResponse): void {
  window.localStorage.setItem(authStorageKey, JSON.stringify(user));
}
