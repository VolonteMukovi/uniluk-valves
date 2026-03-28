import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canPublishScientifique, resolveDashboardScope } from "@/lib/permissions";
import { listPublicationsDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicationCreateForm } from "@/components/dashboard/publication-create-form";

export default async function DashboardPublicationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canPublishScientifique(session)) redirect("/dashboard");

  const scope = await resolveDashboardScope(session);
  const items = await listPublicationsDashboard(scope, "scientifique");

  const filieres = await listFiliereCodes();
  const allowedFiliereIds =
    scope === "all" ? null : scope.map((id) => id.toString());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Publications scientifiques</h1>
        <p className="text-muted-foreground">
          Partagez un travail : texte et lien d’illustration (optionnel).
        </p>
      </div>

      <PublicationCreateForm filieres={filieres} allowedFiliereIds={allowedFiliereIds} />

      <Card>
        <CardHeader>
          <CardTitle>Vos publications récentes</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune publication.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {items.map((p) => (
                <li key={p._id} className="py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{p.status}</Badge>
                    {p.filiere ? (
                      <Badge variant="outline">{p.filiere.code}</Badge>
                    ) : (
                      <Badge variant="outline">Général</Badge>
                    )}
                  </div>
                  <p className="mt-2 font-medium">{p.titre}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
