import { apiFetch, messageForStatus } from "../../services/apiError.js";

// Lee el cuerpo sin fallar si viene vacío o no es JSON (por ejemplo, un error 500).
const readBody = async (res) => {
    const text = await res.text().catch(() => "");
    try {
        return JSON.parse(text);
    } catch {
        return text || null;
    }
};

// Un error en texto plano es el mensaje (una página HTML de error, de un proxy, no se muestra).
const errorText = (parsed) =>
    typeof parsed === "string" && !parsed.trimStart().startsWith("<") ? { message: parsed } : {};

// Si la API no explica el error, se agrega un mensaje legible según el código.
const withStatus = (data, res, fallback) => {
    const result = { ...data, ok: res.ok, status: res.status };
    if (!res.ok && !result.message && !(Array.isArray(result.errors) && result.errors.length)) {
        result.message = messageForStatus(res.status, fallback);
    }
    return result;
};

export const login = (rq, onSuccess, onError) => {
    const { email, password } = rq;
    const normalizedEmail = email.toLowerCase();
    apiFetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
    })
        .then(async (res) => {
            const parsed = await readBody(res);
            let data = {};
            if (!res.ok) {
                data = typeof parsed === "object" && parsed !== null ? parsed : errorText(parsed);
            } else if (typeof parsed === "string") {
                data = { token: parsed };
            } else if (typeof parsed === "object" && parsed !== null) {
                data = parsed;
            }
            onSuccess(withStatus(data, res, "Login failed"));
        })
        .catch(onError);
};

export const register = (rq, onSuccess, onError) => {
    const { name, email, password } = rq;
    const normalizedEmail = email.toLowerCase();
    apiFetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        body: JSON.stringify({ name, email: normalizedEmail, password }),
    })
        .then(async (res) => {
            const parsed = await readBody(res);
            const data = typeof parsed === "object" && parsed !== null ? parsed : errorText(parsed);
            onSuccess(withStatus(data, res, "Registration failed"));
        })
        .catch(onError);
};
