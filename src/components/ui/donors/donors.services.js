import { authFetch } from "../../../services/authFetch.js";

const API = import.meta.env.VITE_API_URL;

export const getRequesters = async () => {
  const res = await authFetch(`${API}/api/Moderator/all-donors`);
  if (!res.ok) throw new Error(`Failed to fetch entities (${res.status})`);
  const json = await res.json();
  return json.data ?? json;
};
