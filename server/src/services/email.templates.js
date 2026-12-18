const TZ = "Africa/Casablanca";
const fmtDate = (d) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: TZ,
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
const fmtTime = (d) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);

// everything a visitor typed is escaped before it goes into HTML
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const oneLine = (s) =>
  String(s ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();

const shell = (clinic, title, body) => `<!doctype html>
<html lang="fr"><body style="margin:0;background:#f4f7fa;font-family:Arial,Helvetica,sans-serif;color:#16253b">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e3e8ef;border-radius:12px">
    <tr><td style="background:#0b63ce;color:#ffffff;padding:18px 24px;font-size:20px;font-weight:bold;border-radius:12px 12px 0 0">${esc(clinic)}</td></tr>
    <tr><td style="padding:24px;font-size:15px;line-height:1.6">
      <h2 style="margin:0 0 12px;font-size:20px">${esc(title)}</h2>${body}
    </td></tr>
  </table>
</td></tr></table></body></html>`;

export function buildEmail(type, { clinic, name, phone, date, reason, link }) {
  const d = fmtDate(date);
  const t = fmtTime(date);
  if (type === "admin_new_request") {
    const rows = [
      ["Patient", name],
      ["Téléphone", phone],
      ["Date souhaitée", `${d} à ${t}`],
      ["Motif", reason],
    ];
    const table = rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 12px 6px 0;color:#5a6b80">${esc(k)}</td><td style="padding:6px 0"><b>${esc(v)}</b></td></tr>`,
      )
      .join("");
    return {
      subject: oneLine(`Nouvelle demande de rendez-vous : ${name}`),
      html: shell(
        clinic,
        "Nouvelle demande de rendez-vous",
        `<p>Une demande vient d’arriver depuis le site.</p><table cellpadding="0" cellspacing="0">${table}</table>
         <p style="margin-top:20px"><a href="https://clinicflow-admin-1tb.pages.dev" style="background:#0b63ce;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Ouvrir les rendez-vous</a></p>`,
      ),
      text: `Nouvelle demande de rendez-vous\n\nPatient : ${name}\nTéléphone : ${phone}\nDate souhaitée : ${d} à ${t}\nMotif : ${reason}\n\n${link}`,
    };
  }

  if (type === "confirmation") {
    return {
      subject: oneLine(`Rendez-vous confirmé le ${d} à ${t}`),
      html: shell(
        clinic,
        "Votre rendez-vous est confirmé",
        `<p>Bonjour ${esc(name)},</p><p>Votre rendez-vous est confirmé le <b>${esc(d)}</b> à <b>${esc(t)}</b>.</p>
         <p>Merci de vous présenter avec votre CIN. Pour modifier ou annuler, contactez-nous.</p>`,
      ),
      text: `Bonjour ${name},\n\nVotre rendez-vous est confirmé le ${d} à ${t}.\nMerci de vous présenter avec votre CIN.\n\n${clinic}`,
    };
  }
  if (type === "request_received") {
    return {
      subject: oneLine(`Demande de rendez-vous reçue : ${d} à ${t}`),
      html: shell(
        clinic,
        "Votre demande a bien été reçue",
        `<p>Bonjour ${esc(name)},</p>
        <p>Nous avons bien reçu votre demande de rendez-vous pour le <b>${esc(d)}</b> à <b>${esc(t)}</b>.</p>
        <p>Votre demande est actuellement en attente de confirmation par notre équipe.</p>
        <p>Nous vous contacterons dès que votre rendez-vous sera confirmé.</p>`,
      ),
      text: `Bonjour ${name},

    Nous avons bien reçu votre demande de rendez-vous pour le ${d} à ${t}.

    Votre demande est actuellement en attente de confirmation par notre équipe.

    Nous vous contacterons dès que votre rendez-vous sera confirmé.

    ${clinic}`,
    };
  }
  if (type === "cancellation") {
    return {
      subject: oneLine(`Rendez-vous annulé : ${d} à ${t}`),
      html: shell(
        clinic,
        "Votre rendez-vous est annulé",
        `<p>Bonjour ${esc(name)},</p><p>Votre rendez-vous du <b>${esc(d)}</b> à <b>${esc(t)}</b> a été annulé.</p>
         <p>Vous pouvez demander un nouveau rendez-vous sur notre site.</p>`,
      ),
      text: `Bonjour ${name},\n\nVotre rendez-vous du ${d} à ${t} a été annulé.\n\n${clinic}`,
    };
  }

  throw new Error(`Unknown email type: ${type}`);
}
