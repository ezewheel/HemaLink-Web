import { apiFetch, throwIfNotOk } from "../../../services/apiError.js";

const API = import.meta.env.VITE_API_URL;

export const cancelAppointment = async (requestId, token) => {
  const url = `${API}/api/Donor/appointment/cancel/${requestId}?cancellationToken=${encodeURIComponent(token)}`;
  
  const res = await apiFetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
  });

  await throwIfNotOk(res, "Cancel failed");

  return res.json().catch(() => ({}));
};
