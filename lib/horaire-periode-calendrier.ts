/**
 * Statut d’affichage basé sur le calendrier : la période est « Actif » tant que
 * le jour (UTC) de dateFin n’est pas strictement avant aujourd’hui (UTC).
 * Aligné avec le filtre MongoDB dans getPublicHoraires / listHorairesDashboard.
 */
export type HorairePeriodeCalendrier = "actif" | "archive";

export function utcYmdFromIso(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

export function todayUtcYmd(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getHorairePeriodeCalendrier(dateFinIso: string): HorairePeriodeCalendrier {
  return utcYmdFromIso(dateFinIso) >= todayUtcYmd() ? "actif" : "archive";
}

export function horairePeriodeCalendrierLabel(p: HorairePeriodeCalendrier): string {
  return p === "actif" ? "Actif" : "Archivé";
}

/** Filtre MongoDB (champ racine) pour la période calendrier. */
export function horairePeriodeMongoMatch(
  periode: "actif" | "archive"
): { $expr: Record<string, unknown> } {
  const todayStr = todayUtcYmd();
  if (periode === "actif") {
    return {
      $expr: {
        $gte: [{ $dateToString: { format: "%Y-%m-%d", date: "$dateFin" } }, todayStr],
      },
    };
  }
  return {
    $expr: {
      $lt: [{ $dateToString: { format: "%Y-%m-%d", date: "$dateFin" } }, todayStr],
    },
  };
}
