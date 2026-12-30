// Vérification d'un message de parent (US-10), utilisée par la Server Action.
// Même règle que la base : 1 à 500 caractères, espaces du début et de la fin ignorés.

export const MESSAGE_MAX_LENGTH = 500;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Espaces retirés par la base (btrim) : espace, tabulations, retours à la ligne, espaces insécables
const EDGE_SPACES = /^[ \t\r\n\v\f\u00a0\u202f]+|[ \t\r\n\v\f\u00a0\u202f]+$/g;

export type MessageFieldErrors = { childId?: string; content?: string };

export type ParsedMessage =
  | { ok: true; childId: string; content: string }
  | { ok: false; fieldErrors: MessageFieldErrors };

// Nombre de caractères comme la base (un émoji compte pour 1)
export function countChars(text: string) {
  return [...text].length;
}

export function parseMessageForm(childId: unknown, content: unknown): ParsedMessage {
  const fieldErrors: MessageFieldErrors = {};

  if (typeof childId !== "string" || !UUID.test(childId)) {
    fieldErrors.childId = "Choisissez l'enfant concerné par votre message.";
  }

  const text = typeof content === "string" ? content.replace(EDGE_SPACES, "") : "";
  if (text.length === 0) {
    fieldErrors.content = "Écrivez votre message avant de l'envoyer.";
  } else if (countChars(text) > MESSAGE_MAX_LENGTH) {
    fieldErrors.content = `Votre message ne doit pas dépasser ${MESSAGE_MAX_LENGTH} caractères.`;
  }

  if (fieldErrors.childId || fieldErrors.content) return { ok: false, fieldErrors };
  return { ok: true, childId: childId as string, content: text };
}
