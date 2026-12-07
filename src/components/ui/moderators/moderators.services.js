import { authFetch } from "../../../services/authFetch.js";

const API = import.meta.env.VITE_API_URL;

export const getModerators = async () => {
  const res = await authFetch(`${API}/api/admin/users?role=1`);
  if (!res.ok) throw new Error(`Failed to fetch moderators (${res.status})`);
  const json = await res.json();
  return json.data;
};

export const getAdmins = async () => {
  const res = await authFetch(`${API}/api/admin/users?role=2`);
  if (!res.ok) throw new Error(`Failed to fetch admins (${res.status})`);
  const json = await res.json();
  return json.data;
};

export const createModerator = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase();
  const res = await authFetch(`${API}/api/admin/moderator`, {
    method: "POST",
    body: JSON.stringify({ name, email: normalizedEmail, password }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(json.message || `Failed to create moderator (${res.status})`);
    err.errors = json.errors || [];
    throw err;
  }
  return json;
};

export const deleteModerator = async (id) => {
  const res = await authFetch(`${API}/api/admin/users/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete moderator (${res.status})`);
  return res;
};

export const promoteModerator = async (email) => {
  const res = await authFetch(`${API}/api/admin/moderator/promote`, {
    method: "PUT",
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error(`Failed to promote moderator (${res.status})`);
  return res.json();
};
