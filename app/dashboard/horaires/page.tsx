import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageHoraires, resolveDashboardScope } from "@/lib/permissions";
import { listHorairesDashboard } from "@/lib/data/dashboard-lists";
import { listFiliereCodes } from "@/lib/data/public";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HoraireCreateForm } from "@/components/dashboard/horaire-create-form";
import { HorairesList } from "@/components/dashboard/horaires-list";

type SearchParams = Promise<{ periode?: string }>;

export default async function DashboardHorairesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canManageHoraires(session)) redirect("/dashboard");

  const sp = await searchParams;
  const periodeRaw = sp.periode?.trim();
  const periodeCalendrier =
    periodeRaw === "actif" || periodeRaw === "archive" ? periodeRaw : "all";

  const scope = await resolveDashboardScope(session);
  const [items, filieres] = await Promise.all([
    listHorairesDashboard(scope, { periodeCalendrier }),
    listFiliereCodes(),
  ]);

  const allowedFiliereIds =
    scope === "all" ? null : scope.map((id) => id.toString());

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
        <h1 className="text-2xl font-bold tracking-tight">Horaires</h1>
        <p className="text-muted-foreground">
          Téléversez des PDF ou images, modifiez ou archivez les documents.
        </p>
      </div>

      {isSecretaire && !session.user.filiereId ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Aucune filière de rattachement sur votre compte. Un administrateur doit vous assigner une
          filière dans <strong>Utilisateurs</strong> pour pouvoir publier des horaires.
        </p>
      ) : null}

      <HoraireCreateForm
        filieres={filieres}
        allowedFiliereIds={allowedFiliereIds}
        assignedFiliere={assignedFiliere}
      />

      <Card>
        <CardHeader className="space-y-4">
          <CardTitle>Documents</CardTitle>
          <form method="get" className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="min-w-[200px] flex-1 sm:max-w-xs">
              <label htmlFor="dash-periode" className="text-sm font-medium text-foreground">
                Statut (période)
              </label>
              <select
                id="dash-periode"
                name="periode"
                defaultValue={periodeRaw ?? ""}
                className="mt-1 flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Tous</option>
                <option value="actif">Actif (période non terminée)</option>
                <option value="archive">Archivé (période terminée)</option>
              </select>
            </div>
            <button
              type="submit"
              className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Filtrer
            </button>
            {periodeRaw === "actif" || periodeRaw === "archive" ? (
              <Link
                href="/dashboard/horaires"
                className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline"
              >
                Réinitialiser
              </Link>
            ) : null}
          </form>
        </CardHeader>
        <CardContent>
          <HorairesList
            items={items}
            filieres={filieres}
            allowedFiliereIds={allowedFiliereIds}
            lockFiliereOnEdit={isSecretaire}
          />
        </CardContent>
      </Card>
    </div>
  );
}
