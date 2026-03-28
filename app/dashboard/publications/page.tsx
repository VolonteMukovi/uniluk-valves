import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canPublishScientifique, resolveDashboardScope } from "@/lib/permissions";
import { listPublicationsDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { listCategoriesAdmin } from "@/lib/data/admin-reference";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PublicationCreateForm } from "@/components/dashboard/publication-create-form";
import { PublicationsList } from "@/components/dashboard/publications-list";

export default async function DashboardPublicationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canPublishScientifique(session)) redirect("/dashboard");

  const scope = await resolveDashboardScope(session);
  const [items, filieres, categories] = await Promise.all([
    listPublicationsDashboard(scope, "scientifique"),
    listFiliereCodes(),
    listCategoriesAdmin(),
  ]);

  const allowedFiliereIds =
    scope === "all" ? null : scope.map((id) => id.toString());

  const catOpts = categories.map((c) => ({ id: c.id, nom: c.nom }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Publications scientifiques</h1>
        <p className="text-muted-foreground">
          Gestion complète des travaux : catégorie, filière, image, archivage.
        </p>
      </div>

      <PublicationCreateForm
        filieres={filieres}
        categories={catOpts}
        allowedFiliereIds={allowedFiliereIds}
      />

      <Card>
        <CardHeader>
          <CardTitle>Liste</CardTitle>
        </CardHeader>
        <CardContent>
          <PublicationsList
            items={items}
            type="scientifique"
            filieres={filieres}
            categories={catOpts}
            allowedFiliereIds={allowedFiliereIds}
            isAdmin={session.user.role === "admin"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
