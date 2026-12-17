
import { z } from "zod";

// Clinic timezone
const TIME_ZONE = "Africa/Casablanca";

// 09:00 to 17:30, every 30 minutes
export const SLOTS = Array.from({ length: 18 }, (_, i) => {
  const minutes = 9 * 60 + i * 30;

  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60
  ).padStart(2, "0")}`;
});

// Get today's date in Morocco
export const todayStr = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${p.year}-${p.month}-${p.day}`;
};

// Maximum booking date: 90 calendar days from Morocco today
export const maxDateStr = () => {
  const [year, month, day] = todayStr().split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + 90));

  return date.toISOString().slice(0, 10);
};

// Get weekday from a calendar date
const getWeekday = (date) => {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

// Available slots depending on the selected day
export const getAvailableSlots = (date) => {
  if (!date || !isValidDate(date)) return [];

  const weekday = getWeekday(date);

  // Sunday: closed
  if (weekday === 0) return [];

  // Saturday: 09:00 to 12:30
  if (weekday === 6) {
    return SLOTS.filter((slot) => slot < "13:00");
  }

  // Monday to Friday: 09:00 to 17:30
  return SLOTS;
};

// Validate a real calendar date
const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

// Convert Morocco local date/time to a UTC timestamp
const moroccoDateTimeToTimestamp = (date, time) => {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);

  const target = Date.UTC(year, month - 1, day, hour, minute);
  let timestamp = target;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(
      formatter
        .formatToParts(new Date(timestamp))
        .map(({ type, value }) => [type, value])
    );

    const represented = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );

    timestamp += target - represented;
  }

  return timestamp;
};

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
    email: z.string().trim().max(254, 'Email trop long')
      .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Email invalide'),
    phone: z
      .string()
      .trim()
      .refine(
        (v) => /^(\+212|00212|0)[567]\d{8}$/.test(v.replace(/[\s.-]/g, "")),
        "Numéro marocain invalide (ex : 0512345678, 0612345678, 0712345678)"
      ),

    birthDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date de naissance requise")
      .refine(
        (v) => isValidDate(v) && v <= todayStr() && Number(v.slice(0, 4)) >= 1900,
        "Date invalide"
      ),

    address: z.string().trim().max(255, "Adresse trop longue"),

    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choisissez une date")
      .refine(isValidDate, "Date invalide"),

    time: z.string().regex(/^\d{2}:\d{2}$/, "Choisissez un créneau"),

    reason: z
      .string()
      .trim()
      .min(3, "Précisez le motif")
      .max(255, "Motif trop long"),

    notes: z.string().trim().max(1000, "Maximum 1000 caractères"),

    website: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (!isValidDate(v.date) || !/^\d{2}:\d{2}$/.test(v.time)) {
      return;
    }

    // Check opening hours and available slots
    if (!getAvailableSlots(v.date).includes(v.time)) {
      ctx.addIssue({
        code: "custom",
        path: ["time"],
        message:
          "Horaires autorisés : lundi-vendredi 09h-18h, samedi 09h-13h. Dimanche fermé.",
      });

      return;
    }

    const appointmentTimestamp = moroccoDateTimeToTimestamp(
      v.date,
      v.time
    );

    if (appointmentTimestamp <= Date.now() + 60 * 60 * 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["time"],
        message: "Choisissez un créneau dans plus d'une heure",
      });
    } else if (appointmentTimestamp > Date.now() + 90 * 864e5) {
      ctx.addIssue({
        code: "custom",
        path: ["date"],
        message: "Maximum 90 jours à l'avance",
      });
    }
  });
