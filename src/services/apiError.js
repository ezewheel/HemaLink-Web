// Arma un Error con el mensaje que manda la API. Cubre las tres formas de error del backend:
// ResponseDto ({ errors: [...] }), un string suelto y ProblemDetails de validación
// ({ title, errors: { campo: [...] } }). Si no hay mensaje, usa `${fallback} (status)`.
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
  const err = new Error(extractMessage(body) || `${fallback} (${res.status})`);
  err.status = res.status;
  err.errors = Array.isArray(body?.errors) ? body.errors : [];
  return err;
};

export const throwIfNotOk = async (res, fallback) => {
  if (!res.ok) throw await apiError(res, fallback);
};
