// Règle du médicament (US-05, décision C6) : un médicament n'est enregistré que si
// la case « Autorisation parentale confirmée » est cochée ET si l'enfant a l'autorisation.
// Appelée par la Server Action avant toute écriture ; la base refuse aussi (trigger R2).

export const MEDICATION_CONSENT_ERROR = "Confirmez l'autorisation parentale pour enregistrer ce médicament.";
export const MEDICATION_NOT_AUTHORIZED_ERROR =
  "Cet enfant n'a pas d'autorisation parentale pour les médicaments.";

export type MedicationCheck = { allowed: true } | { allowed: false; status: 403; error: string };

export function checkMedication(input: {
  parentalConsentConfirmed: boolean;
  childMedicationAuthorized: boolean;
}): MedicationCheck {
  // L'absence d'autorisation de l'enfant est vérifiée en premier : elle bloque dans tous les cas
  if (!input.childMedicationAuthorized) {
    return { allowed: false, status: 403, error: MEDICATION_NOT_AUTHORIZED_ERROR };
  }
  if (!input.parentalConsentConfirmed) {
    return { allowed: false, status: 403, error: MEDICATION_CONSENT_ERROR };
  }
  return { allowed: true };
}
