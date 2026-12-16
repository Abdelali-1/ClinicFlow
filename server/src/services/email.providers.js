import { env } from "../config/env.js";

const consoleProvider = {
  async send({ to, subject, text }) {
    console.log(
      `[EMAIL:console] to=${to.join(", ")}\nsubject: ${subject}\n${text}\n`,
    );
    return { id: `console-${Date.now()}` };
  },
};

// Brevo's HTTP API (port 443): works on Render's free plan, unlike SMTP
const brevoProvider = {
  async send({ to, subject, html, text }) {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": env.brevoApiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: env.mailFromName, email: env.mailFrom },
        to: to.map((email) => ({ email })),
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Brevo HTTP ${res.status}`);
    return { id: data.messageId || `brevo-${Date.now()}` };
  },
};

export const getEmailProvider = () => {
  console.log("[EMAIL] Selected provider:", env.emailProvider);

  if (env.emailProvider === "brevo") {
    if (!env.brevoApiKey || !env.mailFrom) {
      throw new Error("Brevo configuration is incomplete.");
    }

    return brevoProvider;
  }

  if (env.emailProvider === "console") {
    return consoleProvider;
  }

  throw new Error(`Unknown email provider: ${env.emailProvider}`);
};
