// Email d'invitation d'un parent rattaché à un enfant (US-13).
// Textes imposés par le backlog : objet et mention RGPD. Aucune donnée sensible.
import { withDe } from "@/lib/children";
import { escapeHtml, singleLine, type EmailContent } from "@/lib/email";

export const RGPD_MENTION = "Vos données sont stockées de façon sécurisée et ne sont jamais partagées";

export function buildInvitationEmail({
  childFirstName,
  link,
  loginUrl,
}: {
  childFirstName: string;
  link: string;
  loginUrl: string;
}): EmailContent {
  const child = singleLine(childFirstName) || "votre enfant";
  const ofChild = withDe(child); // « de Sarah », « d'Ana Maria »
  const subject = `Vous êtes invité à suivre la journée ${ofChild} sur Les Petits Pas`;
  const intro = `L'équipe de la crèche Les Petits Pas vous invite à suivre la journée ${ofChild} : repas, siestes, activités… et à échanger simplement avec l'équipe.`;

  const text = [
    "Bonjour,",
    "",
    intro,
    "",
    `Créer mon mot de passe : ${link}`,
    "Ce lien est valable 24 heures.",
    "",
    `Vous avez déjà un compte ? Connectez-vous simplement ici : ${loginUrl}`,
    "",
    `${RGPD_MENTION}.`,
    "",
    "Les Petits Pas",
  ].join("\n");

  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:24px;background:#F0F4F8;font-family:Arial,Helvetica,sans-serif;color:#1A237E;">
    <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:12px;padding:28px;">
      <p style="margin:0 0 8px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#546E7A;">Les Petits Pas</p>
      <h1 style="margin:0 0 16px;font-size:20px;line-height:1.4;">${escapeHtml(subject)}</h1>
      <p style="margin:0 0 20px;line-height:1.6;color:#1A237E;">Bonjour,<br>${escapeHtml(intro)}</p>
      <a href="${escapeHtml(link)}" style="display:inline-block;background:#1A237E;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;">Créer mon mot de passe</a>
      <p style="margin:12px 0 20px;font-size:13px;color:#546E7A;">Ce lien est valable 24 heures.</p>
      <p style="margin:0 0 20px;line-height:1.6;">Vous avez déjà un compte ? <a href="${escapeHtml(loginUrl)}" style="color:#1A237E;font-weight:bold;">Connectez-vous simplement ici</a>.</p>
      <p style="margin:0;padding-top:16px;border-top:1px solid #DFE7EE;font-size:13px;color:#546E7A;">${RGPD_MENTION}.</p>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}
