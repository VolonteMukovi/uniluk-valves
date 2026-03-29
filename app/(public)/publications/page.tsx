import type { Metadata } from "next";
import Link from "next/link";
import { getPublicPublications } from "@/lib/data/public";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { AuthorCredit } from "@/components/public/author-credit";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Publications scientifiques",
  description: "Travaux et publications scientifiques — UNILUK.",
};

type SearchParams = Promise<{ page?: string; q?: string }>;

export default async function PublicationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Number(sp.page) || 1;
  const q = sp.q?.trim() || undefined;

  const data = await getPublicPublications({ page, type: "scientifique", q });
  const totalPages = Math.max(1, Math.ceil(data.total / 12));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Publications scientifiques</h1>
        <p className="mt-2 text-muted-foreground">
          Articles et ressources publiées par la communauté universitaire.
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
          placeholder="Rechercher…"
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
            Aucune publication pour le moment.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {data.items.map((p) => (
            <li key={p._id}>
              <Link
                href={`/publications/${p._id}`}
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
              <Card className="h-full cursor-pointer overflow-hidden transition-shadow hover:shadow-md">
                {p.images[0] ? (
                  <div className="relative aspect-video w-full overflow-hidden bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ) : null}
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Scientifique</Badge>
                    {p.categorie?.nom ? (
                      <Badge variant="outline">{p.categorie.nom}</Badge>
                    ) : null}
                    {p.filiere ? (
                      <Badge variant="outline">{p.filiere.code}</Badge>
                    ) : null}
                  </div>
                  <CardTitle className="text-lg leading-snug">{p.titre}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <AuthorCredit auteur={p.auteur} />
                  <p className="line-clamp-4 text-sm text-muted-foreground">
                    {p.description || "—"}
                  </p>
                </CardContent>
              </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={data.page} totalPages={totalPages} basePath="/publications" searchParams={{ q }} />
    </div>
  );
}
