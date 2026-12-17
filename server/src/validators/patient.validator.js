import { z } from "zod";
import { optionalText, realDate, text } from "../utils/helpers.validator.js";
import { normalizeMoroccanPhone } from "../utils/phone.js";

export const idParam = z.object({
    id: z.string().uuid("Format UUID invalide")
}).strict();

const emailField = z.string().trim().toLowerCase().max(254)
  .refine((v) => v === '' || z.string().email().safeParse(v).success, 'Email invalide')
  .nullish()
  .transform((v) => v || null);

export const patientSchema = z.object({
    fullName: text(2, 120)
                .refine((v) => /^[\p{L}\p{M}' .-]+$/u.test(v), 'Nom invalide'),
    cin: z.string()
            .trim()
            .min(1, "La CIN ne peut pas être vide.")
            .regex(/^[A-Za-z0-9]{4,20}$/, 'CIN invalide')
            .transform((s) => s.toUpperCase()),
    email: emailField,
    phone: z.string().trim().max(25)
            .refine((v) => normalizeMoroccanPhone(v), 'Numéro marocain invalide (ex : 0612345678)')
            .transform((v) => normalizeMoroccanPhone(v)),

    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide')
            .refine(realDate, 'Date invalide')
            .refine((v) => new Date(v) <= new Date() && new Date(v).getFullYear() >= 1900, 'Date invalide'),

    address: optionalText(255),

}).strict();

export const listPatientsQuery = z.object({
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    _ts: z.coerce.number().int().positive().optional(),
}).strict();

// export const listPatientsSchema = z.object({
//     page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
//     limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
//     search: z.string().optional().transform((val) => val ? val.trim() : ''),
// });

