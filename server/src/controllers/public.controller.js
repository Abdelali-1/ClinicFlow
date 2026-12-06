import { asyncHandler } from "../utils/asyncHandler.js";
import * as svc from "../services/public.service.js"

export const createRequest = asyncHandler(async (req,res) => {
    const body = req.validated.body;
    if(!body.website) await svc.createRequest(body);
    res.status(201).json({message:"Demande reçu"});
});