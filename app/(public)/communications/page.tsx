import type { Metadata } from "next";
import Link from "next/link";
import { getPublicPublications } from "@/lib/data/public";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { AuthorCredit } from "@/components/public/author-credit";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Communications officielles",
  description: "Annonces et communications officielles de l’Université UNILUK.",
};

type SearchParams = Promise<{ page?: string; q?: string }>;

export default async function CommunicationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Number(sp.page) || 1;
  const q = sp.q?.trim() || undefined;

  const data = await getPublicPublications({ page, type: "communication", q });

  const totalPages = Math.max(1, Math.ceil(data.total / 12));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Communications officielles</h1>
        <p className="mt-2 text-muted-foreground">
          Dernières annonces du décanat et de l’administration.
        </p>
      </div>

      <form
        className="mb-8 flex flex-col gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row"
        method="get"
      >
        <input type="hidden" name="page" value="1" />
        <input
          type="search"
          name="q"
          placeholder="Rechercher par mot-clé…"
          defaultValue={q ?? ""}
          className="h-11 flex-1 rounded-xl border border-input bg-background px-4 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          Rechercher
        </button>
      </form>

      {data.items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-muted-foreground">
            Aucune communication publiée pour le moment.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {data.items.map((p) => (
            <li key={p._id}>
              <Link
                href={`/communications/${p._id}`}
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>Officiel</Badge>
                    {p.filiere ? (
                      <Badge variant="outline">{p.filiere.code}</Badge>
                    ) : (
                      <Badge variant="secondary">Général</Badge>
                    )}
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={p.createdAt}
                    >
                      {new Date(p.createdAt).toLocaleDateString("fr-FR", {
                        dateStyle: "long",
                      })}
                    </time>
                  </div>
                  <CardTitle className="text-xl">{p.titre}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <AuthorCredit auteur={p.auteur} />
                  <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                    {p.description || "—"}
                  </p>
                </CardContent>
              </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={data.page} totalPages={totalPages} basePath="/communications" searchParams={{ q }} />
    </div>
  );
}
