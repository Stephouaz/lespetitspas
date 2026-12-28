import { Badge } from "@/components/ui/badge";
import { sectionLabel, type Section } from "@/lib/children";

// Couleur par section (charte « Nuage »), texte toujours marine
const sectionStyles: Record<Section, string> = {
  bebes: "bg-secondary/35",
  moyens: "bg-primary/35",
  grands: "bg-accent/35",
};

export function SectionBadge({ section }: { section: Section }) {
  return (
    <Badge className={`${sectionStyles[section]} text-foreground`}>
      {sectionLabel(section)}
    </Badge>
  );
}
