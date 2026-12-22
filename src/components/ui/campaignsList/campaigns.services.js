import { authFetch } from "../../../services/authFetch.js";
import { apiFetch, throwIfNotOk } from "../../../services/apiError.js";

const API = import.meta.env.VITE_API_URL;

const BLOOD_TYPE_LABELS = {
  A_Pos: "A+", A_Neg: "A-",
  B_Pos: "B+", B_Neg: "B-",
  AB_Pos: "AB+", AB_Neg: "AB-",
  O_Pos: "O+", O_Neg: "O-",
};

const BLOOD_TYPE_INT = {
  A_Pos: 0, A_Neg: 1,
  B_Pos: 2, B_Neg: 3,
  AB_Pos: 4, AB_Neg: 5,
  O_Pos: 6, O_Neg: 7,
};

const BLOOD_TYPE_API_KEYS = Object.fromEntries(
  Object.entries(BLOOD_TYPE_LABELS).map(([k, v]) => [v, k])
);

export const ALL_BLOOD_TYPES = Object.keys(BLOOD_TYPE_LABELS);

export const formatBloodType = (apiType) => BLOOD_TYPE_LABELS[apiType] || apiType;

// Fecha y hora de la campaña en hora argentina (como en los emails), con un formato fijo
// que no depende del navegador: "Thu, Dec 3, 2026 · 10:00".
const CAMPAIGN_TIME_ZONE = "America/Argentina/Buenos_Aires";
const campaignDateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: CAMPAIGN_TIME_ZONE,
});
const campaignTimeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: CAMPAIGN_TIME_ZONE,
});

export const formatCampaignDate = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  // Espacios duros dentro de la fecha: si no entra, se corta antes de la hora y no a mitad de fecha.
  const day = campaignDateFormat.format(date).replace(/ /g, "\u00A0");
  return `${day} · ${campaignTimeFormat.format(date)}`;
};

// El formulario de campaña también trabaja en hora argentina, sea cual sea la zona del navegador.
const campaignPartsFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  hourCycle: "h23", timeZone: CAMPAIGN_TIME_ZONE,
});

const campaignParts = (date) => Object.fromEntries(
  campaignPartsFormat.formatToParts(date)
    .filter((p) => p.type !== "literal")
    .map((p) => [p.type, Number(p.value)])
);

const pad = (n) => String(n).padStart(2, "0");

// Fecha ISO -> valor de <input type="datetime-local"> en hora argentina: "2026-12-03T10:00".
export const toCampaignInputValue = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const p = campaignParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
};

// Lo inverso: el valor del input, leído como hora argentina, como Date. null si no es válido.
export const fromCampaignInputValue = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value ?? "");
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  // Diferencia entre la hora argentina y UTC en ese momento (hoy siempre 3 horas: no hay horario de verano).
  const p = campaignParts(new Date(asUtc));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - asUtc;
  return new Date(asUtc - offset);
};

export const toApiBloodType = (label) => BLOOD_TYPE_API_KEYS[label] || label;

const toIntBloodTypes = (types) => types.map((t) => BLOOD_TYPE_INT[t] ?? t);

export const getBloodRequests = async () => {
  const res = await apiFetch(`${API}/api/Donor/blood-requests`);
  await throwIfNotOk(res, "Request failed");
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Failed to fetch campaigns");
  return json.data;
};

export const signUpToDonate = async ({ bloodRequestId, donorName, donorEmail, donorPhone }) => {
  const normalizedEmail = donorEmail.toLowerCase();
  const res = await apiFetch(`${API}/api/Donor/blood-requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bloodRequestId, donorName, donorEmail: normalizedEmail, donorPhone }),
  });
  await throwIfNotOk(res, "Request failed");
  return res.json().catch(() => ({}));
};

export const createBloodRequest = async ({ requesterId, requestDate, address, bloodTypesNeeded, targetUnits }) => {
  const res = await authFetch(`${API}/api/Moderator/blood-requests?requesterId=${requesterId}`, {
    method: "POST",
    body: JSON.stringify({ requestDate, address, bloodTypesNeeded: toIntBloodTypes(bloodTypesNeeded), targetUnits }),
  });
  await throwIfNotOk(res, "Create failed");
  return res.json().catch(() => ({}));
};

export const updateBloodRequest = async (requestId, { requestDate, address, bloodTypesNeeded, targetUnits }) => {
  const res = await authFetch(`${API}/api/Moderator/blood-requests/${requestId}`, {
    method: "PUT",
    body: JSON.stringify({ requestDate, address, bloodTypesNeeded: toIntBloodTypes(bloodTypesNeeded), targetUnits }),
  });
  await throwIfNotOk(res, "Update failed");
  return res.json().catch(() => ({}));
};

export const deleteBloodRequest = async (requestId) => {
  const res = await authFetch(`${API}/api/Moderator/blood-requests/${requestId}`, {
    method: "DELETE",
  });
  await throwIfNotOk(res, "Delete failed");
  return res.json().catch(() => ({}));
};

export const createRequesterBloodRequest = async ({ requestDate, address, bloodTypesNeeded, targetUnits }) => {
  const res = await authFetch(`${API}/api/Requester/blood-requests`, {
    method: "POST",
    body: JSON.stringify({ requestDate, address, bloodTypesNeeded: toIntBloodTypes(bloodTypesNeeded), targetUnits }),
  });
  await throwIfNotOk(res, "Create failed");
  return res.json().catch(() => ({}));
};

export const updateRequesterBloodRequest = async (requestId, { requestDate, address, bloodTypesNeeded, targetUnits }) => {
  const res = await authFetch(`${API}/api/Requester/blood-requests/${requestId}`, {
    method: "PUT",
    body: JSON.stringify({ requestDate, address, bloodTypesNeeded: toIntBloodTypes(bloodTypesNeeded), targetUnits }),
  });
  await throwIfNotOk(res, "Update failed");
  return res.json().catch(() => ({}));
};

export const cancelRequesterBloodRequest = async (requestId) => {
  const res = await authFetch(`${API}/api/Requester/blood-requests/cancel/${requestId}`, {
    method: "PUT",
  });
  await throwIfNotOk(res, "Cancel failed");
  return res.json().catch(() => ({}));
};

export const REQUEST_STATUSES = ["Open", "Completed", "Expired", "Cancelled"];

const statusQuery = (statuses) => {
  const params = new URLSearchParams();
  statuses.forEach((s) => params.append("statuses", s));
  return params.toString() ? `?${params.toString()}` : '';
};

// Los anotados de una campaña. La entidad usa su propio endpoint, que solo responde por sus campañas.
export const getCampaignDonors = async (requestId, asStaff) => {
  const path = asStaff ? "Moderator" : "Requester";
  const res = await authFetch(`${API}/api/${path}/donors?bloodRequestId=${requestId}`);
  await throwIfNotOk(res, "Failed to fetch donors");
  const json = await res.json();
  return json.data ?? [];
};

export const registeredDonors = (campaign) => campaign.targetUnits - campaign.remainingUnits;

// Las campañas de todas las entidades, en cualquier estado (moderador y admin).
export const getAllBloodRequests = async (statuses = []) => {
  const res = await authFetch(`${API}/api/Moderator/blood-requests${statusQuery(statuses)}`);
  await throwIfNotOk(res, "Request failed");
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Failed to fetch campaigns");
  return json.data;
};

// La API rechaza editar o cancelar campañas vencidas, canceladas o que ya pasaron
// (una completa que pasó sigue figurando como "Completed").
export const canEditCampaign = (campaign) =>
  !["Expired", "Cancelled"].includes(campaign.requestStatus) && new Date(campaign.requestDate) > new Date();

export const getOwnBloodRequests = async (statuses = []) => {
  const res = await authFetch(`${API}/api/Requester/blood-requests/own${statusQuery(statuses)}`);
  await throwIfNotOk(res, "Request failed");
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Failed to fetch your campaigns");
  return json.data;
};
