import { authFetch } from "../../../services/authFetch.js";
import { throwIfNotOk } from "../../../services/apiError.js";

const API = import.meta.env.VITE_API_URL;

export const getRequesters = async () => {
  const res = await authFetch(`${API}/api/Moderator/all-donors`);
  await throwIfNotOk(res, "Failed to fetch donors");
  const json = await res.json();
  return json.data ?? json;
};
