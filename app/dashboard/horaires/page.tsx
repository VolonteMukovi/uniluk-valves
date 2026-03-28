import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { canManageHoraires } from "@/lib/permissions";
import { resolveDashboardScope } from "@/lib/permissions";
import { listHorairesDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HoraireCreateForm } from "@/components/dashboard/horaire-create-form";

export default async function DashboardHorairesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canManageHoraires(session)) redirect("/dashboard");

  const scope = await resolveDashboardScope(session);
  const [items, filieres] = await Promise.all([
    listHorairesDashboard(scope),
    listFiliereCodes(),
  ]);

  const allowedFiliereIds =
    scope === "all" ? null : scope.map((id) => id.toString());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Horaires</h1>
        <p className="text-muted-foreground">
          Publiez des emplois du temps (lien PDF ou image) pour vos filières.
        </p>
      </div>

      <HoraireCreateForm filieres={filieres} allowedFiliereIds={allowedFiliereIds} />

      <Card>
        <CardHeader>
          <CardTitle>Derniers documents</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun horaire enregistré.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {items.map((h) => (
                <li
                  key={h._id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {h.filiere ? (
                        <Badge variant="secondary">{h.filiere.code}</Badge>
                      ) : null}
                      <Badge variant={h.status === "actif" ? "success" : "outline"}>
                        {h.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {h.filiere?.nom ?? "—"} ·{" "}
                      {new Date(h.dateDebut).toLocaleDateString("fr-FR")} —{" "}
                      {new Date(h.dateFin).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <Link
                    href={h.fichier}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Fichier
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
