
import { asyncHandler } from "../utils/asyncHandler.js";
import * as svc from "../services/public.service.js";
import { sendAppointmentEmail } from "../services/email.service.js";
import { emitToStaff } from '../realtime/index.js';

export const createRequest = asyncHandler(async (req, res) => {
  const body = req.validated.body;

  // Honeypot: pretend the request was accepted, but save nothing.
  if (body.website) {
    return res.status(200).json({
      message: "Votre demande a bien été prise en compte.",
    });
  }

  const result = await svc.createRequest(body);

  // Notify the clinic only when a new appointment was created.
  if (result.status === "created") {
    sendAppointmentEmail(
      result.appointmentId,
      "admin_new_request"
    ).catch((error) => {
      console.error("[EMAIL] Admin notification failed:", error.message);
    });
    emitToStaff('appointment:created', { id: result.appointmentId, source: 'online' });
    emitToStaff('patient:changed');
  }

  // Identical public response for new and duplicate requests.
  return res.status(200).json({
    message: "Votre demande a bien été prise en compte.",
  });
});
