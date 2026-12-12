import { z } from "zod";
import { isWithinClinicHours } from "../utils/clinic-hours.js";

export const STATUSES = ["pending", "confirmed", "cancelled"];

export const appointmentSchema = z.object({
    patientId: z.string()
        .uuid("Format UUID invalide"),

    appointmentDate: z.coerce
                        .date("La date du rendez-vous est obligatoire.")
                        .refine(
                            isWithinClinicHours,
                            `Le rendez-vous doit être prévu pendant 
                            les horaires d'ouverture : lundi-vendredi 09h-18h,
                            samedi 09h-13h. Dimanche fermé.`
                        ),

    status: z.enum(STATUSES, "Statut invalide")
        .default("pending"),

    reason: z.string()
        .trim()
        .max(255, "Le motif ne peut pas dépasser 255 caractères.")
        .min(3, "Le motif doit contenir au moins 3 caractères."),

    notes: z.string()
        .trim()
        .max(2000, "Les notes ne peuvent pas dépasser 2000 caractères.")
        .nullish()
}).strict();

export const listAppointmentQuery = z.object({
    _ts: z.coerce.number()
        .int("Le paramètre de cache doit être un entier.")
        .positive("Le paramètre de cache doit être positif.")
        .optional(),

    date: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "La date doit respecter le format AAAA-MM-JJ.")
        .optional(),

    status: z.enum(STATUSES, "Statut invalide")
        .optional(),

    patientId: z.string()
        .uuid("Format UUID invalide")
        .optional(),
}).strict();

export const updateStatusSchema = z.object({
    status: z.enum(STATUSES, "Statut invalide")
}).strict();