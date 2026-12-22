import { authFetch } from "../../../services/authFetch.js";
import { throwIfNotOk } from "../../../services/apiError.js";

const API = import.meta.env.VITE_API_URL;

export const ADMISSION_STATUS = {
  0: "Pending",
  1: "Approved",
  2: "Rejected",
};

export const ADMISSION_PENDING = 0;
export const ADMISSION_ACCEPTED = 1;
export const ADMISSION_REJECTED = 2;

export const formatAdmissionStatus = (status) => ADMISSION_STATUS[status] ?? `Unknown (${status})`;

export const getRequesters = async () => {
  const res = await authFetch(`${API}/api/Moderator/requesters`);
  await throwIfNotOk(res, "Failed to fetch entities");
  const json = await res.json();
  return json.data ?? json;
};

export const getPendingRequesters = async () => {
  const res = await authFetch(`${API}/api/Moderator/pending-requesters`);
  await throwIfNotOk(res, "Failed to fetch pending entities");
  const json = await res.json();
  return json.data ?? json;
};

export const acceptRequester = async (id) => {
  const res = await authFetch(`${API}/api/Moderator/accept?id=${id}`, {
    method: 'PUT',
  });
  await throwIfNotOk(res, "Failed to accept entity");
  return res;
};

export const rejectRequester = async (id) => {
  const res = await authFetch(`${API}/api/Moderator/reject?id=${id}`, {
    method: 'PUT',
  });
  await throwIfNotOk(res, "Failed to reject entity");
  return res;
};

export const deleteRequester = async (id) => {
  const res = await authFetch(`${API}/api/admin/users/${id}`, {
    method: 'DELETE',
  });
  await throwIfNotOk(res, "Failed to delete entity");
  return res;
};
