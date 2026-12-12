import { asyncHandler } from "../utils/asyncHandler.js";
import * as srv from "../services/appointment.service.js"

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ appointment: await srv.create(req.validated.body, req.user.id) });
});

export const list = asyncHandler(async (req, res) => {
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
  });

  res.json({
    items: await srv.list(req.validated.query),
  });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const appointment = await srv.updateStatus(req.validated.params.id, req.validated.body.status);
  res.json({appointment});
});
