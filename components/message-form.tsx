"use client";

import { Send } from "lucide-react";
import { startTransition, useActionState, useState } from "react";

import { sendMessage, type SendMessageState } from "@/app/parent/messages/new/actions";
import { ChoiceGroup, FieldError } from "@/components/choice-group";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { countChars, MESSAGE_MAX_LENGTH } from "@/lib/message-input";

const initialState: SendMessageState = { ok: false };

// Formulaire « Écrire à l'équipe » (US-10) : enfant parmi les siens, 500 caractères maximum
export function MessageForm({ childrenList }: { childrenList: { id: string; firstName: string }[] }) {
  const [state, formAction, pending] = useActionState(sendMessage, initialState);
  const options = Object.fromEntries(childrenList.map((c) => [c.id, c.firstName]));
  const onlyChild = childrenList.length === 1 ? childrenList[0].id : undefined;

  return (
    <Card className="gap-5 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Nouveau message</p>
        <h2 className="text-2xl font-bold tracking-tight">Écrire à l&apos;équipe</h2>
        <p className="text-sm text-muted-foreground">L&apos;équipe de la crèche pourra consulter votre message.</p>
      </div>

      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          // Envoi sans remise à zéro automatique du formulaire (le texte reste en cas d'erreur)
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => formAction(formData));
        }}
      >
        <ChoiceGroup
          name="childId"
          legend="Enfant concerné"
          options={options}
          defaultValue={onlyChild}
          error={state.fieldErrors?.childId}
        />

        {/* Recréé après chaque envoi réussi : la zone de texte se vide */}
        <MessageField key={state.sentAt ?? 0} error={state.fieldErrors?.content} pending={pending} />

        {state.error && (
          <p role="alert" className="rounded-lg border border-destructive bg-destructive/30 px-4 py-3 text-sm">
            {state.error}
          </p>
        )}
        {state.ok && (
          <p role="status" className="rounded-lg border border-secondary bg-secondary/30 px-4 py-3 text-sm">
            Votre message a bien été envoyé à l&apos;équipe. Merci !
          </p>
        )}
      </form>
    </Card>
  );
}

function MessageField({ error, pending }: { error?: string; pending: boolean }) {
  const [text, setText] = useState("");
  const count = countChars(text);
  const empty = text.trim().length === 0;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor="message-content">Votre message</Label>
        <Textarea
          id="message-content"
          name="content"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MESSAGE_MAX_LENGTH}
          rows={6}
          placeholder="Écrivez votre message ici…"
          aria-describedby={`message-count${error ? " content-error" : ""}`}
          aria-invalid={error ? true : undefined}
          className="min-h-36 bg-card"
        />
        {error && <FieldError id="content-error">{error}</FieldError>}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span id="message-count" className="text-sm text-muted-foreground">
          {count}/{MESSAGE_MAX_LENGTH}
          <span className="sr-only"> caractères</span>
        </span>
        <Button type="submit" variant="action" className="h-11 px-6" disabled={empty || pending}>
          <Send aria-hidden="true" />
          {pending ? "Envoi…" : "Envoyer"}
        </Button>
      </div>
    </>
  );
}
