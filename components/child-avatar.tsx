import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials, type ChildSummary } from "@/lib/children";

const avatarStyles = {
  bebes: "bg-secondary",
  moyens: "bg-primary",
  grands: "bg-accent",
} as const;

// Photo de l'enfant, ou ses initiales si aucune photo
export function ChildAvatar({ child, className }: { child: ChildSummary; className?: string }) {
  return (
    <Avatar className={className}>
      {child.photoUrl && (
        <AvatarImage src={child.photoUrl} alt={`Photo de ${child.firstName}`} />
      )}
      <AvatarFallback
        className={`${avatarStyles[child.section]} font-semibold text-foreground`}
        aria-hidden="true"
      >
        {initials(child.firstName, child.lastName)}
      </AvatarFallback>
    </Avatar>
  );
}
