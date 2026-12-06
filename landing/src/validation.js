import { z } from "zod";

export const SLOTS = Array.from({ length: 18 }, (_, i) => {
  const m = 9 * 60 + i * 30; // 09:00 ... 17:30
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

export const todayStr = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
export const maxDateStr = () =>
  new Date(Date.now() + 90 * 864e5).toLocaleDateString("en-CA");

export const bookingSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nom trop court")
      .max(120, "Nom trop long")
      .regex(/^[\p{L}\p{M}' .-]+$/u, "Lettres uniquement"),
    cin: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9]{4,20}$/, "CIN invalide (lettres et chiffres)"),
    phone: z
      .string()
      .trim()
      .refine(
        (v) => /^(\+212|00212|0)[67]\d{8}$/.test(v.replace(/[\s.-]/g, "")),
        "Numéro marocain invalide (ex : 0612345678)",
      ),
    birthDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date de naissance requise")
      .refine(
        (v) => new Date(v) <= new Date() && new Date(v).getFullYear() >= 1900,
        "Date invalide",
      ),
    address: z.string().trim().max(255, "Adresse trop longue"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choisissez une date"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Choisissez un créneau"),
    reason: z
      .string()
      .trim()
      .min(3, "Précisez le motif")
      .max(255, "Motif trop long"),
    notes: z.string().trim().max(1000, "Maximum 1000 caractères"),
    website: z.string().optional(), // honeypot
  })
  .superRefine((v, ctx) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || !/^\d{2}:\d{2}$/.test(v.time))
      return;
    const at = new Date(`${v.date}T${v.time}`).getTime();
    if (at < Date.now() + 60 * 60 * 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["time"],
        message: "Choisissez un créneau dans plus d’une heure",
      });
    } else if (at > Date.now() + 90 * 864e5) {
      ctx.addIssue({
        code: "custom",
        path: ["date"],
        message: "Maximum 90 jours à l’avance",
      });
    }
  });
