import { auth } from "../../firebase";

/**
 * Wrapper around `fetch` that automatically attaches the signed-in Firebase user's ID Token
 * via `Authorization: Bearer <token>` header instead of spoofable custom admin headers.
 */
export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  try {
    const user = auth?.currentUser;
    if (user) {
      const token = await user.getIdToken();
      if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }
  } catch (err) {
    console.warn("[authFetch] Failed to resolve Firebase ID token:", err);
  }
  return fetch(input, {
    ...init,
    headers
  });
}
