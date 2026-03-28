import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { getPublicHoraires, listFiliereCodes } from "@/lib/data/public";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Horaires de cours",
  description: "Consultez les horaires officiels par filière — UNILUK.",
};

type SearchParams = Promise<{ page?: string; filiere?: string }>;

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

  const [data, filieres] = await Promise.all([
    getPublicHoraires({ page, filiereCode }),
    listFiliereCodes(),
  ]);

  const totalPages = Math.max(1, Math.ceil(data.total / 12));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Horaires de cours</h1>
        <p className="mt-2 text-muted-foreground">
          Documents officiels par période et par filière. Aucune connexion requise.
        </p>
      </div>

      <form
        className="mb-8 flex flex-col gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row sm:items-end"
        method="get"
      >
        <div className="flex-1">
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
            Aucun horaire actif pour le moment. Revenez plus tard ou choisissez une autre
            filière.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.items.map((h) => (
            <li key={h._id}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {h.filiere ? (
                      <Badge variant="secondary">{h.filiere.code}</Badge>
                    ) : null}
                    <CardTitle className="text-base">
                      {h.filiere?.nom ?? "Filière"}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {formatRange(h.dateDebut, h.dateFin)}
                  </p>
                  <Link
                    href={h.fichier}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    <FileDown className="size-4" />
                    Télécharger / ouvrir le document
                  </Link>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={data.page}
        totalPages={totalPages}
        basePath="/horaires"
        searchParams={{ filiere: filiereCode }}
      />
    </div>
  );
}
