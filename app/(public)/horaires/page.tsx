import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { getPublicHoraires, listFiliereCodes } from "@/lib/data/public";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { AuthorCredit } from "@/components/public/author-credit";
import { HorairePeriodeBadge } from "@/components/public/horaire-periode-badge";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Horaires de cours",
  description: "Consultez les horaires officiels par filière — UNILUK.",
};

type SearchParams = Promise<{ page?: string; filiere?: string; periode?: string }>;

function formatRange(from: string, to: string) {
  const a = new Date(from);
  const b = new Date(to);
  return (
    a.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) +
    " — " +
    b.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
  );
}

export default async function HorairesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Number(sp.page) || 1;
  const filiereCode = sp.filiere?.trim() || undefined;
  const periodeRaw = sp.periode?.trim();
  const periodeCalendrier =
    periodeRaw === "actif" || periodeRaw === "archive" ? periodeRaw : "all";

  const [data, filieres] = await Promise.all([
    getPublicHoraires({ page, filiereCode, periodeCalendrier }),
    listFiliereCodes(),
  ]);

  const totalPages = Math.max(1, Math.ceil(data.total / 12));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Horaires de cours</h1>
        <p className="mt-2 text-muted-foreground">
          Documents officiels par période et par filière. Le statut <strong>Actif</strong> ou{" "}
          <strong>Archivé</strong> reflète la fin de la période (dates). Aucune connexion requise.
        </p>
      </div>

      <form
        className="mb-8 flex flex-col gap-4 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end"
        method="get"
      >
        <input type="hidden" name="page" value="1" />
        <div className="min-w-[200px] flex-1">
          <label htmlFor="filiere" className="text-sm font-medium text-foreground">
            Filière
          </label>
          <select
            id="filiere"
            name="filiere"
            defaultValue={filiereCode ?? ""}
            className="mt-1 flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Toutes les filières</option>
            {filieres.map((f) => (
              <option key={f._id} value={f.code}>
                {f.nom} ({f.code})
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[200px] flex-1 sm:max-w-xs">
          <label htmlFor="periode" className="text-sm font-medium text-foreground">
            Statut (période)
          </label>
          <select
            id="periode"
            name="periode"
            defaultValue={periodeRaw ?? ""}
            className="mt-1 flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Tous</option>
            <option value="actif">Actif (période en cours ou à venir)</option>
            <option value="archive">Archivé (période terminée)</option>
          </select>
        </div>
        <button
          type="submit"
          className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          Filtrer
        </button>
      </form>

      {data.items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-muted-foreground">
            {filiereCode || periodeCalendrier !== "all" ? (
              <>
                Aucun horaire ne correspond à ces critères. Essayez d’autres filtres ou{" "}
                <Link href="/horaires" className="font-medium text-primary hover:underline">
                  réinitialiser
                </Link>
                .
              </>
            ) : (
              <>
                Aucun horaire actif pour le moment. Revenez plus tard ou choisissez une autre
                filière.
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.items.map((h) => (
            <li key={h._id}>
              <Link
                href={`/horaires/${h._id}`}
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
              <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {h.filiere ? (
                      <Badge variant="secondary">{h.filiere.code}</Badge>
                    ) : null}
                    <HorairePeriodeBadge periode={h.periodeCalendrier} />
                    <CardTitle className="text-base">
                      {h.filiere?.nom ?? "Filière"}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <AuthorCredit auteur={h.auteur} />
                  <p className="text-sm text-muted-foreground">
                    {formatRange(h.dateDebut, h.dateFin)}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    <FileDown className="size-4 shrink-0" aria-hidden />
                    Voir le détail et le document
                  </span>
                </CardContent>
              </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={data.page}
        totalPages={totalPages}
        basePath="/horaires"
        searchParams={{
          filiere: filiereCode,
          periode: periodeRaw === "actif" || periodeRaw === "archive" ? periodeRaw : undefined,
        }}
      />
    </div>
  );
}
