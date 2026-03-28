import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageCommunications, resolveDashboardScope } from "@/lib/permissions";
import { listPublicationsDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CommunicationCreateForm } from "@/components/dashboard/communication-create-form";
import { PublicationsList } from "@/components/dashboard/publications-list";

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
          Publiez, modifiez ou supprimez les annonces officielles.
        </p>
      </div>

      <CommunicationCreateForm
        filieres={filieres}
        allowedFiliereIds={allowedFiliereIds}
        isAdmin={session.user.role === "admin"}
      />

      <Card>
        <CardHeader>
          <CardTitle>Liste</CardTitle>
        </CardHeader>
        <CardContent>
          <PublicationsList
            items={items}
            type="communication"
            filieres={filieres}
            categories={[]}
            allowedFiliereIds={allowedFiliereIds}
            isAdmin={session.user.role === "admin"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
