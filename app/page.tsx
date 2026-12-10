import Image from "next/image"

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-8 px-4 py-10 text-center sm:px-6 md:py-16">
      <Image
        src="/home-illustration.svg"
        alt="Une petite crèche sous un ciel de nuages, avec un chemin de petits pas"
        width={800}
        height={500}
        priority
        className="h-auto w-full rounded-3xl shadow-sm"
      />
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Bienvenue sur Les Petits Pas
        </h1>
        <p className="text-lg text-muted-foreground">
          Chaque journée de votre enfant, partagée en douceur entre la crèche et la maison.
        </p>
        <p className="text-sm text-muted-foreground">
          Application développée par Stéphane Ouazana
        </p>
      </div>
    </main>
  )
}
