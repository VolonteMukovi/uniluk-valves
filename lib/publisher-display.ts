/** Infos affichables publiquement sur l’auteur (pas d’email). */
export type PublicAuthorInfo = {
  nom: string;
  roleLabel: string;
};

export function publicRoleLabelFr(role: string): string {
  switch (role) {
    case "admin":
      return "Administration";
    case "secretaire":
      return "Secrétariat";
    case "etudiant":
      return "Étudiant";
    default:
      return role ? role : "";
  }
}

/** `populate` User avec au moins `nom` et `role`. */
export function authorFromPopulatedUser(u: unknown): PublicAuthorInfo | null {
  if (!u || typeof u !== "object") return null;
  const o = u as { nom?: string; role?: string };
  const nom = (o.nom ?? "").trim();
  if (!nom) return null;
  return { nom, roleLabel: publicRoleLabelFr(String(o.role ?? "")) };
}
