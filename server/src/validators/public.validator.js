import { z } from 'zod';
import { normalizeMoroccanPhone } from '../utils/phone.js';

const clean = (s) => s.replace(/[\u0000-\u001F\u007F<>]/g, '').trim();

const text = (min, max) =>
    z.string().max(max * 2).transform(clean).pipe(z.string().min(min).max(max));

const optionalText = (max) =>
    z.string().max(max * 2).transform(clean).pipe(z.string().max(max))
        .nullish().transform((v) => v || null);

const realDate = (v) => {
    const d = new Date(v);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v; // rejects 2021-02-31
};

const patient = z.object({
    fullName: text(2, 120).refine((v) => /^[\p{L}\p{M}' .-]+$/u.test(v), 'Nom invalide'),
    cin: z.string().trim().regex(/^[A-Za-z0-9]{4,20}$/, 'CIN invalide').transform((s) => s.toUpperCase()),
    phone: z.string().trim().max(25)
        .refine((v) => normalizeMoroccanPhone(v), 'Numéro marocain invalide (ex : 0612345678)')
        .transform((v) => normalizeMoroccanPhone(v)),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide')
        .refine(realDate, 'Date invalide')
        .refine((v) => new Date(v) <= new Date() && new Date(v).getFullYear() >= 1900, 'Date invalide'),
    address: optionalText(255),
}).strict(); 

const appointment = z.object({
    appointmentDate: z.string().datetime({ offset: true })
        .transform((s) => new Date(s))
        .refine((d) => d.getTime() > Date.now() + 60 * 60 * 1000, 'Choisissez un créneau dans plus d’une heure')
        .refine((d) => d.getTime() < Date.now() + 90 * 24 * 60 * 60 * 1000, 'Maximum 90 jours à l’avance'),
    reason: text(3, 255),
    notes: optionalText(1000),
}).strict();

export const publicRequestSchema = z.object({
    patient,
    appointment,
    website: z.string().max(200).optional(),
}).strict();