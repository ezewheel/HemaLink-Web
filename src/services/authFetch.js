import { TOKEN_KEY } from "./authContext/auth.utils.js";
import { apiFetch } from "./apiError.js";

export const SESSION_EXPIRED_EVENT = "hemalink:session-expired";
export const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";

// fetch con el token de la sesión. Solo lo usan pantallas con sesión, así que un 401 significa
// que la sesión ya no sirve: venció, la cuenta se borró o se cerró en otra pestaña.
// Se avisa a AuthContextProvider para que la cierre.
export async function authFetch(url, options = {}) {
  const token = window.localStorage.getItem(TOKEN_KEY);
  const res = await apiFetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 401) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    throw new Error(SESSION_EXPIRED_MESSAGE);
  }
  return res;
}
