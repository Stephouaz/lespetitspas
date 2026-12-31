import { timingSafeEqual } from "node:crypto";

import { sendEmail } from "@/lib/email";
import { buildInvitationEmail } from "@/lib/invitation-email";
import { createAdminClient } from "@/lib/supabase/admin";

// Invitation d'un parent (US-13). Appelée par le webhook Supabase à chaque ajout
// dans family_members : pas d'utilisateur connecté, donc un secret partagé
// (INVITATION_WEBHOOK_SECRET) est vérifié à la place, et tout appel sans lui est refusé.
// Le client admin sert uniquement aux usages 1 et 2 d'AGENTS.md (lien d'invitation,
// prénom de l'enfant et email du parent).

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function hasValidSecret(request: Request) {
  const expected = process.env.INVITATION_WEBHOOK_SECRET;
  const received = request.headers.get("x-webhook-secret");
  if (!expected || !received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function POST(request: Request) {
  // 1. Secret partagé, comparé en temps constant
  if (!hasValidSecret(request)) return json(401, { error: "non autorisé" });

  // 2. Contenu de l'appel : un ajout dans public.family_members
  const payload = (await request.json().catch(() => null)) as {
    type?: string;
    schema?: string;
    table?: string;
    record?: { child_id?: unknown; profile_id?: unknown };
  } | null;
  const childId = payload?.record?.child_id;
  const profileId = payload?.record?.profile_id;
  if (
    payload?.type !== "INSERT" ||
    payload.schema !== "public" ||
    payload.table !== "family_members" ||
    typeof childId !== "string" ||
    typeof profileId !== "string" ||
    !UUID.test(childId) ||
    !UUID.test(profileId)
  ) {
    return json(400, { error: "appel invalide" });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  if (!appUrl) {
    console.error("[US-13] NEXT_PUBLIC_APP_URL manquante");
    return json(500, { error: "configuration incomplète" });
  }

  try {
    const admin = createAdminClient();

    // 3. Prénom de l'enfant et email du parent
    const [{ data: child, error: childError }, { data: userData, error: userError }] = await Promise.all([
      admin.from("children").select("first_name").eq("id", childId).maybeSingle(),
      admin.auth.admin.getUserById(profileId),
    ]);
    if (childError || userError) throw new Error(childError?.message ?? userError?.message);
    const email = userData.user?.email;
    if (!child || !email) return json(404, { error: "enfant ou parent introuvable" });

    // 4. Lien pour choisir son mot de passe (le compte du parent existe déjà), valable
    //    le temps réglé dans Supabase (« Email OTP expiration » : 24 h)
    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: `${appUrl}/login` },
    });
    if (linkError || !linkData.properties?.action_link) {
      throw new Error(`lien d'invitation : ${linkError?.message ?? "absent"}`);
    }

    // 5. Envoi de l'email (prénom neutralisé dans le contenu)
    const result = await sendEmail(
      [email],
      buildInvitationEmail({
        childFirstName: child.first_name,
        link: linkData.properties.action_link,
        loginUrl: `${appUrl}/login`,
      }),
    );
    if (!result.ok) throw new Error(result.error);

    return json(200, { ok: true });
  } catch (e) {
    console.error("[US-13] Invitation non envoyée :", e instanceof Error ? e.message : e);
    return json(500, { error: "invitation non envoyée" });
  }
}
