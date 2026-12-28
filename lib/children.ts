// Enfants : types, sections et recherche (code partagé serveur / navigateur)

export type Section = "bebes" | "moyens" | "grands";

export type ChildSummary = {
  id: string;
  firstName: string;
  lastName: string;
  section: Section;
  photoUrl: string | null;
};

// Valeurs en base (docs/datamodel.md) -> libellés affichés
export const SECTIONS: { value: Section; label: string }[] = [
  { value: "bebes", label: "Bébés" },
  { value: "moyens", label: "Moyens" },
  { value: "grands", label: "Grands" },
];

export function sectionLabel(section: Section) {
  return SECTIONS.find((s) => s.value === section)?.label ?? section;
}

// Initiales comme dans le prototype : premières lettres des 2 premiers mots
// (« Ana Maria Bernard » -> AM, « Sarah Bernard » -> SB)
export function initials(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// Minuscules et sans accents : « ilyes » trouve « Ilyès »
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function filterChildren(
  children: ChildSummary[],
  query: string,
  section: Section | "all",
) {
  const q = normalize(query);
  return children.filter(
    (child) =>
      (section === "all" || child.section === section) &&
      (q === "" || normalize(`${child.firstName} ${child.lastName}`).includes(q)),
  );
}
