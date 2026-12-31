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

export async function sendEmail(to: string[], content: EmailContent): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !fromEmail) return { ok: false, error: "RESEND_API_KEY ou RESEND_FROM_EMAIL manquante" };
  if (to.length === 0) return { ok: false, error: "aucun destinataire" };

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
