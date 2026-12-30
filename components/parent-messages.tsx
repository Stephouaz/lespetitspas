import { MessageForm } from "@/components/message-form";
import { Card } from "@/components/ui/card";
import { formatMessageDate } from "@/lib/dates";

export type SentMessage = { id: string; content: string; createdAt: string; childFirstName: string | null };

// Messages côté parent (US-10) : formulaire et historique de ses propres messages
export function ParentMessages({
  childrenList,
  messages,
}: {
  childrenList: { id: string; firstName: string }[];
  messages: SentMessage[];
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground">Échangez simplement avec l&apos;équipe</p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {childrenList.length > 0 ? (
          <MessageForm childrenList={childrenList} />
        ) : (
          <Card className="gap-2 p-6 text-center">
            <p className="font-heading text-lg font-semibold">Aucun enfant n&apos;est encore rattaché à votre compte</p>
            <p className="text-muted-foreground">
              Contactez l&apos;équipe de la crèche : vous pourrez ensuite lui écrire depuis cette page.
            </p>
          </Card>
        )}

        <section aria-labelledby="sent-title" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="sent-title" className="text-2xl font-bold tracking-tight">
              Messages envoyés
            </h2>
            <p className="text-sm text-muted-foreground">Les plus récents en premier.</p>
          </div>

          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-6 py-10 text-center">
              <p className="font-heading text-lg font-semibold">Vous n&apos;avez pas encore envoyé de message à l&apos;équipe</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {messages.map((m) => (
                <li key={m.id}>
                  <Card className="gap-2 p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="font-semibold">{m.childFirstName ? `Pour ${m.childFirstName}` : "Message"}</span>
                      <time dateTime={m.createdAt} className="text-sm text-muted-foreground">
                        {formatMessageDate(m.createdAt)}
                      </time>
                    </div>
                    <p className="break-words whitespace-pre-line text-muted-foreground">{m.content}</p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
