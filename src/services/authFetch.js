import { TOKEN_KEY } from "./authContext/auth.utils.js";

export const SESSION_EXPIRED_EVENT = "hemalink:session-expired";
export const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";

// fetch con el token de la sesión. Un 401 con token significa que el backend ya no lo
// acepta (vencido o inválido): se avisa a AuthContextProvider para que cierre la sesión.
export async function authFetch(url, options = {}) {
  const token = window.localStorage.getItem(TOKEN_KEY);
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 401 && token) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    throw new Error(SESSION_EXPIRED_MESSAGE);
  }
  return res;
}
