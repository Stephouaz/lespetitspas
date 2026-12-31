// Notification de l'équipe à chaque nouveau message d'un parent (US-14).
// RGPD : l'email ne contient JAMAIS le texte du message, seulement les prénoms
// et un lien vers /staff/messages (aucune donnée de santé ne quitte l'application).
import { withDe } from "@/lib/children";
import { escapeHtml, singleLine, type EmailContent } from "@/lib/email";

export function buildNewMessageEmail({
  parentFirstName,
  childFirstName,
  appUrl,
}: {
  parentFirstName: string | null;
  childFirstName: string;
  appUrl: string;
}): EmailContent {
  const parent = singleLine(parentFirstName ?? "") || null;
  const child = singleLine(childFirstName) || "votre enfant";
  // « Nouveau message de Julie pour Sarah » (« d'Isabelle » devant une voyelle)
  const from = parent ? withDe(parent) : "d'un parent";
  const subject = `Nouveau message ${from} pour ${child}`;
  const link = `${appUrl.replace(/\/+$/, "")}/staff/messages`;

  const text = `${subject}\n\nVoir les messages : ${link}\n\nLes Petits Pas`;
  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:24px;background:#F0F4F8;font-family:Arial,Helvetica,sans-serif;color:#1A237E;">
    <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:12px;padding:28px;">
      <p style="margin:0 0 8px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#546E7A;">Les Petits Pas</p>
      <h1 style="margin:0 0 20px;font-size:20px;line-height:1.4;">${escapeHtml(subject)}</h1>
      <a href="${escapeHtml(link)}" style="display:inline-block;background:#1A237E;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;">Voir les messages</a>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}
