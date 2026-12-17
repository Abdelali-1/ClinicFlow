
const BASE = import.meta.env.VITE_API_URL || "/api";

// Patient data and appointment data are sent separately.
export const toPayload = (d) => ({
  patient: {
    fullName: d.fullName,
    cin: d.cin,
    email: d.email || null,
    phone: d.phone,
    birthDate: d.birthDate,
    address: d.address || null,
  },
  appointment: {
    appointmentDate: new Date(
      `${d.date}T${d.time}`
    ).toISOString(),
    reason: d.reason,
    notes: d.notes || null,
  },
  website: d.website || "",
});

export async function sendRequest(payload) {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const res = await fetch(`${BASE}/public/appointment-requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const err = new Error(data.message || "Une erreur est survenue.");

      err.status = res.status;
      err.details = data.details;

      throw err;
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = new Error(
        "Le serveur met trop de temps à répondre. Réessayez."
      );
      timeoutError.code = "TIMEOUT";
      throw timeoutError;
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Server field "patient.cin" -> form field "cin"
// Server field "appointment.appointmentDate" -> form field "time"
export function mapServerErrors(details = []) {
  const out = {};

  for (const { field, message } of details) {
    const last = field.split(".").pop();
    const key = last === "appointmentDate" ? "time" : last;

    if (!out[key]) {
      out[key] = message;
    }
  }

  return out;
}
