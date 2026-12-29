// Messages des parents : valeurs en base (docs/datamodel.md) et libellés affichés
export type MessageStatus = "nouveau" | "lu" | "traite";

export type StaffMessage = {
  id: string;
  content: string;
  status: MessageStatus;
  createdAt: string;
  parentFirstName: string | null;
  childFirstName: string | null;
};

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  nouveau: "Nouveau",
  lu: "Lu",
  traite: "Traité",
};
