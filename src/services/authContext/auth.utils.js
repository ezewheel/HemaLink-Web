export const TOKEN_KEY = "hemalink-token";

export const ROLES = {
  REQUESTER: 0,
  MODERATOR: 1,
  ADMIN: 2,
};

export function decodeToken(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(payload)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const ROLE_KEYS = [
  "role",
  "roles",
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role",
];

const ROLE_NAME_MAP = {
  requester: ROLES.REQUESTER,
  moderator: ROLES.MODERATOR,
  admin: ROLES.ADMIN,
};

function parseRole(value) {
  if (value == null) return null;
  const num = Number(value);
  if (!Number.isNaN(num)) return num;
  const mapped = ROLE_NAME_MAP[String(value).toLowerCase()];
  return mapped !== undefined ? mapped : null;
}

export function getRoleFromToken(token) {
  const payload = decodeToken(token);
  if (!payload) return null;

  for (const key of ROLE_KEYS) {
    if (payload[key] !== undefined) return parseRole(payload[key]);
  }

  for (const [key, value] of Object.entries(payload)) {
    if (ROLE_KEYS.includes(key.toLowerCase())) {
      return parseRole(value);
    }
  }

  return null;
}

const EMAIL_CLAIM = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";

// Los tokens emitidos antes de que la API incluyera "name" solo traen el email.
export function getAccountName(payload) {
  return payload?.name || payload?.[EMAIL_CLAIM] || payload?.email || "";
}

// Diferencia entre el reloj de esta PC y el del servidor, medida al iniciar sesión con la hora
// de emisión del token. Así un reloj adelantado o atrasado no adelanta ni atrasa el vencimiento.
const CLOCK_OFFSET_KEY = "hemalink-clock-offset";

export function saveClockOffset(payload) {
  const issuedAt = payload?.iat ?? payload?.nbf;
  if (typeof issuedAt !== "number") return;
  window.localStorage.setItem(CLOCK_OFFSET_KEY, String(Date.now() - issuedAt * 1000));
}

export function clearClockOffset() {
  window.localStorage.removeItem(CLOCK_OFFSET_KEY);
}

const getClockOffset = () => Number(window.localStorage.getItem(CLOCK_OFFSET_KEY)) || 0;

// Milisegundos que le quedan al token según el reloj de esta PC. null si no trae exp.
export function msUntilExpiry(payload) {
  if (typeof payload?.exp !== "number") return null;
  return payload.exp * 1000 + getClockOffset() - Date.now();
}

// exp viene en segundos. Sin exp no se puede decidir acá: decide el backend (401).
export function isTokenExpired(payload) {
  const msLeft = msUntilExpiry(payload);
  return msLeft !== null && msLeft <= 0;
}
