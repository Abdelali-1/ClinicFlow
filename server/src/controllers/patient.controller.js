
import { asyncHandler } from "../utils/asyncHandler.js";
import * as srv from "../services/patient.service.js";
import { emitToStaff } from "../realtime/index.js";

export const create = asyncHandler(async (req, res) => {
  const patient = await srv.create(req.validated.body);

  // Notify staff only after successful database insertion.
  await emitToStaff("patient:changed", {
    id: patient.id,
  });

  res.status(201).json({ patient });
});

export const list = asyncHandler(async (req, res) => {
  res.json(await srv.list(req.validated.query));
});

export const getOne = asyncHandler(async (req, res) => {
  res.json({
    patient: await srv.getById(req.validated.params.id),
  });
});

export const update = asyncHandler(async (req, res) => {
  const patient = await srv.update(
    req.validated.params.id,
    req.validated.body,
  );

  await emitToStaff("patient:changed", {
    id: patient.id,
  });

  res.json({ patient });
});

export const remove = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  await srv.remove(id);

  await emitToStaff("patient:changed", { id });

  res.status(204).end();
});
