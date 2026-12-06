import {z} from "zod";
export const clean = (s) => s.replace(/[\u0000-\u001F\u007F<>]/g, '').trim();

export const text = (min, max) =>
    z.string().max(max * 2).transform(clean).pipe(z.string().min(min).max(max));

export const optionalText = (max) =>
    z.string().max(max * 2).transform(clean).pipe(z.string().max(max))
        .nullish().transform((v) => v || null);

export const realDate = (v) => {
    const d = new Date(v);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v; // rejects 2021-02-31
};// rejects 2021-02-31