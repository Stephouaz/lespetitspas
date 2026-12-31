// Envoi de la notification « nouveau message » à tous les membres de l'équipe (US-14).
// Serveur uniquement. Les emails de l'équipe sont lus avec le client admin
// (usage n° 3 autorisé par AGENTS.md). En cas d'échec, l'erreur est notée dans
// les journaux et rien n'est renvoyé à l'écran : le message reste enregistré.
import { sendEmail } from "@/lib/email";
import { buildNewMessageEmail } from "@/lib/staff-notification";
import { createAdminClient } from "@/lib/supabase/admin";

export async function notifyStaffOfNewMessage(parentFirstName: string | null, childFirstName: string) {
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!appUrl) throw new Error("NEXT_PUBLIC_APP_URL manquante");

    const admin = createAdminClient();
    const { data: staff, error } = await admin.from("profiles").select("id").eq("role", "staff");
    if (error) throw new Error(`lecture de l'équipe : ${error.message}`);

    const emails: string[] = [];
    for (const { id } of staff) {
      const { data, error: userError } = await admin.auth.admin.getUserById(id);
      if (userError) throw new Error(`lecture d'un compte de l'équipe : ${userError.message}`);
      if (data.user?.email) emails.push(data.user.email);
    }
    if (emails.length === 0) throw new Error("aucun email d'équipe trouvé");

    const result = await sendEmail(emails, buildNewMessageEmail({ parentFirstName, childFirstName, appUrl }));
    if (!result.ok) throw new Error(result.error);
  } catch (e) {
    console.error("[US-14] Notification de l'équipe non envoyée :", e instanceof Error ? e.message : e);
  }
}
