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

  const isSecretaire = session.user.role === "secretaire";
  const assignedFiliere =
    isSecretaire && session.user.filiereId
      ? (() => {
          const f = filieres.find((x) => x._id === session.user.filiereId);
          return f ? { id: f._id, nom: f.nom, code: f.code } : null;
        })()
      : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Publications scientifiques</h1>
        <p className="text-muted-foreground">
          Gestion complète des travaux : catégorie, filière, image, archivage.
        </p>
      </div>

      {isSecretaire && !session.user.filiereId ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Aucune filière de rattachement sur votre compte. Un administrateur doit vous assigner une
          filière dans <strong>Utilisateurs</strong> pour publier des travaux scientifiques.
        </p>
      ) : null}

      <PublicationCreateForm
        filieres={filieres}
        categories={catOpts}
        allowedFiliereIds={allowedFiliereIds}
        assignedFiliere={assignedFiliere}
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
            lockFiliereOnEdit={isSecretaire}
          />
        </CardContent>
      </Card>
    </div>
  );
}
