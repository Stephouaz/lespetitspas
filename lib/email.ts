// Envoi d'emails par l'API Resend (serveur uniquement), sans paquet supplémentaire.
// La clé RESEND_API_KEY et l'expéditeur RESEND_FROM_EMAIL viennent des variables de Vercel.

// Neutralise un texte avant de l'insérer dans du HTML (prénoms, etc.)
export function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Texte sur une seule ligne, sans caractères de contrôle (objet d'un email)
export function singleLine(text: string) {
  return text.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
}

export type EmailContent = { subject: string; text: string; html: string };

export type SendEmailResult = { ok: true; id: string } | { ok: false; error: string };

// Mode test (staging uniquement) : l'expéditeur de test de Resend n'accepte que
// l'adresse exacte du compte Resend. Si EMAIL_TEST_RECIPIENT est définie (Preview
// seulement, jamais en production), tous les emails partent vers cette adresse ;
// l'objet reste inchangé et le corps indique les destinataires prévus.
// Le code ignore cette variable en production, même si elle y était ajoutée par erreur.
export function applyTestRecipient(
  to: string[],
  content: EmailContent,
  testRecipient: string | undefined,
  vercelEnv: string | undefined,
): { to: string[]; content: EmailContent } {
  if (!testRecipient || vercelEnv === "production") return { to, content };
  const intended = to.join(", ");
  const notice = `Email de test (staging) – destinataire prévu : ${intended}`;
  return {
    to: [testRecipient],
    content: {
      subject: content.subject,
      text: `${notice}\n\n${content.text}`,
      html: content.html.replace(
        /<body([^>]*)>/,
        `<body$1><p style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#546E7A;text-align:center;">${escapeHtml(notice)}</p>`,
      ),
    },
  };
}

export async function sendEmail(recipients: string[], original: EmailContent): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !fromEmail) return { ok: false, error: "RESEND_API_KEY ou RESEND_FROM_EMAIL manquante" };
  if (recipients.length === 0) return { ok: false, error: "aucun destinataire" };
  const { to, content } = applyTestRecipient(
    recipients,
    original,
    process.env.EMAIL_TEST_RECIPIENT,
    process.env.VERCEL_ENV,
  );

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `Les Petits Pas <${fromEmail}>`,
        to,
        subject: content.subject,
        text: content.text,
        html: content.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!response.ok || !body.id) {
      return { ok: false, error: `Resend ${response.status} : ${body.message ?? "réponse inattendue"}` };
    }
    return { ok: true, id: body.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "erreur réseau" };
  }
}
