import { authFetch } from "../../../services/authFetch.js";
import { throwIfNotOk } from "../../../services/apiError.js";

const API = import.meta.env.VITE_API_URL;

export const getModerators = async () => {
  const res = await authFetch(`${API}/api/admin/users?role=1`);
  await throwIfNotOk(res, "Failed to fetch moderators");
  const json = await res.json();
  return json.data;
};

export const getAdmins = async () => {
  const res = await authFetch(`${API}/api/admin/users?role=2`);
  await throwIfNotOk(res, "Failed to fetch admins");
  const json = await res.json();
  return json.data;
};

export const createModerator = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase();
  const res = await authFetch(`${API}/api/admin/moderator`, {
    method: "POST",
    body: JSON.stringify({ name, email: normalizedEmail, password }),
  });
  await throwIfNotOk(res, "Failed to create moderator");
  return res.json().catch(() => ({}));
};

export const deleteModerator = async (id) => {
  const res = await authFetch(`${API}/api/admin/users/${id}`, {
    method: "DELETE",
  });
  await throwIfNotOk(res, "Failed to delete moderator");
  return res;
};

export const promoteModerator = async (email) => {
  const res = await authFetch(`${API}/api/admin/moderator/promote`, {
    method: "PUT",
    body: JSON.stringify({ email }),
  });
  await throwIfNotOk(res, "Failed to promote moderator");
  return res.json();
};
