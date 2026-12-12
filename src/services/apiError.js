export const NETWORK_ERROR_MESSAGE = "Can't reach the server. Check your internet connection and try again.";

// fetch, pero sin conexión (o con la API caída) lanza un error que se puede mostrar,
// en lugar de "Failed to fetch", que cambia según el navegador.
export const apiFetch = async (url, options) => {
  try {
    return await fetch(url, options);
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    const networkError = new Error(NETWORK_ERROR_MESSAGE, { cause: err });
    networkError.network = true;
    throw networkError;
  }
};

// Mensaje para una respuesta de error que no trae texto propio.
export const messageForStatus = (status, fallback) => {
  if (status >= 500) return "The server had a problem. Please try again in a few minutes.";
  if (status === 403) return "You don't have permission to do this.";
  if (status === 429) return "Too many attempts. Please wait a few minutes and try again.";
  return `${fallback} (${status})`;
};

// Arma un Error con el mensaje que manda la API. Cubre las tres formas de error del backend:
// ResponseDto ({ errors: [...] }), un string suelto y ProblemDetails de validación
// ({ title, errors: { campo: [...] } }). Si no hay mensaje, usa messageForStatus.
const extractMessage = (body) => {
  if (typeof body === "string") return body;
  if (!body || typeof body !== "object") return null;
  const { errors } = body;
  if (Array.isArray(errors)) return errors.find(Boolean) ?? body.message ?? null;
  if (errors && typeof errors === "object") {
    return Object.values(errors).flat().find(Boolean) ?? body.title ?? null;
  }
  return body.message ?? body.title ?? null;
};

export const apiError = async (res, fallback) => {
  const text = (await res.text().catch(() => "")).trim();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    // Texto plano sí; una página HTML de error (proxy, Azure) no se muestra.
    body = text && !text.startsWith("<") ? text : null;
  }
  const err = new Error(extractMessage(body) || messageForStatus(res.status, fallback));
  err.status = res.status;
  err.errors = Array.isArray(body?.errors) ? body.errors : [];
  return err;
};

export const throwIfNotOk = async (res, fallback) => {
  if (!res.ok) throw await apiError(res, fallback);
};
