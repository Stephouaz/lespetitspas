"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

import { markAsRead, markAsTreated } from "@/app/staff/messages/actions";
import { MessageStatusBadge } from "@/components/message-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMessageDate } from "@/lib/dates";
import type { MessageStatus, StaffMessage } from "@/lib/messages";

const initialOf = (name: string | null) => (name?.trim().charAt(0) || "?").toUpperCase();

// Boîte de réception de l'équipe : liste à gauche, message ouvert à droite (en dessous sur téléphone)
export function MessagesInbox({ messages, initialId }: { messages: StaffMessage[]; initialId: string | null }) {
  const [selectedId, setSelectedId] = useState<string | null>(
    initialId && messages.some((m) => m.id === initialId) ? initialId : null,
  );
  // Statuts affichés tout de suite, avant la confirmation du serveur
  const [localStatus, setLocalStatus] = useState<Record<string, MessageStatus>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const detailRef = useRef<HTMLDivElement>(null);
  const openedOnLoad = useRef(false);

  const statusOf = (m: StaffMessage) => localStatus[m.id] ?? m.status;
  const selected = messages.find((m) => m.id === selectedId) ?? null;

  function open(message: StaffMessage, scroll = true) {
    setSelectedId(message.id);
    setError(null);
    if (scroll) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (statusOf(message) === "nouveau") {
      setLocalStatus((s) => ({ ...s, [message.id]: "lu" }));
      startTransition(async () => {
        const result = await markAsRead(message.id);
        if (!result.ok) {
          setLocalStatus((s) => ({ ...s, [message.id]: "nouveau" }));
          setError(result.error ?? "Le statut n'a pas pu être mis à jour.");
        }
      });
    }
  }

  // Ouverture directe depuis « Voir le message » (fiche enfant) : le message passe à « lu »
  useEffect(() => {
    if (openedOnLoad.current || !selected) return;
    openedOnLoad.current = true;
    if (selected.status === "nouveau") {
      startTransition(async () => {
        const result = await markAsRead(selected.id);
        if (!result.ok) setError(result.error ?? "Le statut n'a pas pu être mis à jour.");
      });
    }
  }, [selected]);

  function treat(message: StaffMessage) {
    setError(null);
    const previous = statusOf(message);
    setLocalStatus((s) => ({ ...s, [message.id]: "traite" }));
    startTransition(async () => {
      const result = await markAsTreated(message.id);
      if (!result.ok) {
        setLocalStatus((s) => ({ ...s, [message.id]: previous }));
        setError(result.error ?? "Le statut n'a pas pu être mis à jour.");
      }
    });
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-6 py-14 text-center">
        <p className="font-heading text-lg font-semibold">Aucun message pour le moment.</p>
        <p className="text-muted-foreground">Les messages des familles apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <Card className="grid gap-0 overflow-hidden p-0 lg:grid-cols-2">
      <ul aria-label="Messages des parents" className="divide-y border-b lg:border-r lg:border-b-0">
        {messages.map((m) => {
          const isSelected = m.id === selectedId;
          return (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => open(m)}
                aria-current={isSelected ? "true" : undefined}
                className={`flex w-full gap-3 px-5 py-4 text-left hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset ${isSelected ? "bg-muted" : ""}`}
              >
                <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/25 font-semibold">
                  {initialOf(m.parentFirstName)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{m.parentFirstName ?? "Parent"}</span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      {formatMessageDate(m.createdAt)}
                      <MessageStatusBadge status={statusOf(m)} />
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">Pour {m.childFirstName ?? "un enfant"}</span>
                  <span className={`line-clamp-2 text-sm ${statusOf(m) === "nouveau" ? "font-semibold" : ""}`}>{m.content}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div ref={detailRef} className="scroll-mt-4 p-6" aria-live="polite">
        {selected ? (
          <article className="flex flex-col gap-4" aria-labelledby="message-title">
            <header className="flex items-start gap-3">
              <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/25 text-lg font-semibold">
                {initialOf(selected.parentFirstName)}
              </span>
              <div className="flex flex-1 flex-col">
                <h2 id="message-title" className="font-heading text-xl font-bold">{selected.parentFirstName ?? "Parent"}</h2>
                <p className="text-sm text-muted-foreground">À propos de {selected.childFirstName ?? "un enfant"}</p>
              </div>
              <MessageStatusBadge status={statusOf(selected)} />
            </header>
            <p className="text-sm text-muted-foreground">{formatMessageDate(selected.createdAt)}</p>
            <p className="text-lg whitespace-pre-line">{selected.content}</p>
            {statusOf(selected) === "traite" ? (
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="size-5" aria-hidden="true" /> Message traité
              </p>
            ) : (
              <Button variant="action" className="h-11 w-fit px-5" disabled={pending} onClick={() => treat(selected)}>
                <Check aria-hidden="true" /> Marquer comme traité
              </Button>
            )}
            {error && (
              <p role="alert" className="rounded-lg border border-destructive bg-destructive/30 px-4 py-3 text-sm">{error}</p>
            )}
          </article>
        ) : (
          <div className="flex h-full min-h-48 flex-col items-center justify-center gap-1 text-center">
            <p className="font-heading text-lg font-semibold">Sélectionnez un message</p>
            <p className="text-muted-foreground">Son contenu apparaîtra ici.</p>
          </div>
        )}
      </div>
    </Card>
  );
}
