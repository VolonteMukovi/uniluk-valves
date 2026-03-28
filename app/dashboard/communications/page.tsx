import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageCommunications, resolveDashboardScope } from "@/lib/permissions";
import { listPublicationsDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommunicationCreateForm } from "@/components/dashboard/communication-create-form";

export default async function DashboardCommunicationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canManageCommunications(session)) redirect("/dashboard");

  const scope = await resolveDashboardScope(session);
  const [items, filieres] = await Promise.all([
    listPublicationsDashboard(scope, "communication"),
    listFiliereCodes(),
  ]);

  const allowedFiliereIds =
    scope === "all" ? null : scope.map((id) => id.toString());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Communications</h1>
        <p className="text-muted-foreground">
          Publiez des annonces officielles visibles sur le site public.
        </p>
      </div>

      <CommunicationCreateForm
        filieres={filieres}
        allowedFiliereIds={allowedFiliereIds}
        isAdmin={session.user.role === "admin"}
      />

      <Card>
        <CardHeader>
          <CardTitle>Dernières communications</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune communication.</p>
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
                    <time className="text-xs text-muted-foreground" dateTime={p.createdAt}>
                      {new Date(p.createdAt).toLocaleString("fr-FR")}
                    </time>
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
