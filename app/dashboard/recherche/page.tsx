import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { dashboardSearch } from "@/lib/data/search";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type SearchParams = Promise<{ q?: string }>;

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const results = await dashboardSearch({
    q,
    role: session.user.role,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Recherche</h1>
        <p className="text-muted-foreground">
          Résultats pour « {q || "…"} » (publications, horaires
          {session.user.role === "admin" ? ", utilisateurs" : ""}).
        </p>
      </div>

      {q.length < 2 ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            Saisissez au moins 2 caractères dans la barre du haut.
          </CardContent>
        </Card>
      ) : results.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            Aucun résultat.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {results.map((r, i) => (
            <li key={`${r.kind}-${r.id}-${i}`}>
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{r.kind}</Badge>
                    {r.kind === "publication" ? (
                      <Badge variant="outline">{r.type}</Badge>
                    ) : null}
                    {r.kind === "user" ? (
                      <Badge variant="outline" className="capitalize">
                        {r.role}
                      </Badge>
                    ) : null}
                  </div>
                  <CardTitle className="text-base">
                    {r.kind === "publication"
                      ? r.titre
                      : r.kind === "horaire"
                        ? r.label
                        : r.nom}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  {r.kind === "publication" || r.kind === "horaire" ? (
                    r.excerpt ? <p className="line-clamp-2">{r.excerpt}</p> : null
                  ) : null}
                  {r.kind === "user" ? <p>{r.email}</p> : null}
                  <div className="flex flex-wrap gap-2">
                    {r.kind === "publication" ? (
                      <Link
                        href={
                          r.type === "communication"
                            ? `/communications/${r.id}`
                            : `/publications/${r.id}`
                        }
                        className="font-medium text-primary hover:underline"
                      >
                        Voir la fiche publique
                      </Link>
                    ) : null}
                    {r.kind === "horaire" ? (
                      <Link
                        href={`/horaires/${r.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        Voir la fiche publique
                      </Link>
                    ) : null}
                    {r.kind === "user" ? (
                      <Link
                        href="/dashboard/utilisateurs"
                        className="font-medium text-primary hover:underline"
                      >
                        Ouvrir les utilisateurs
                      </Link>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
