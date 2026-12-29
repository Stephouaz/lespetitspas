import { Badge } from "@/components/ui/badge";
import { MESSAGE_STATUS_LABELS, type MessageStatus } from "@/lib/messages";

// Badge de statut (charte « Nuage »), texte toujours marine
const styles: Record<MessageStatus, string> = {
  nouveau: "bg-accent/45",
  lu: "bg-primary/35",
  traite: "bg-secondary/40",
};

export function MessageStatusBadge({ status }: { status: MessageStatus }) {
  return <Badge className={`${styles[status]} text-foreground`}>{MESSAGE_STATUS_LABELS[status]}</Badge>;
}
