import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageHoraires, resolveDashboardScope } from "@/lib/permissions";
import { listHorairesDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HoraireCreateForm } from "@/components/dashboard/horaire-create-form";
import { HorairesList } from "@/components/dashboard/horaires-list";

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
          Téléversez des PDF ou images, modifiez ou archivez les documents.
        </p>
      </div>

      <HoraireCreateForm filieres={filieres} allowedFiliereIds={allowedFiliereIds} />

      <Card>
        <CardHeader>
          <CardTitle>Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <HorairesList
            items={items}
            filieres={filieres}
            allowedFiliereIds={allowedFiliereIds}
          />
        </CardContent>
      </Card>
    </div>
  );
}
