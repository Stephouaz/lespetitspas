import { getCurrentProfile } from "@/lib/auth";

// Page provisoire : remplacée par la vraie page à l'étape suivante
export default async function ParentHomePage() {
  const profile = await getCurrentProfile();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Bonjour {profile?.firstName ?? ""} 👋
      </h1>
      <p className="text-muted-foreground">Bienvenue dans votre espace famille. La journée de vos enfants s&apos;affichera très bientôt ici.</p>
    </main>
  );
}
