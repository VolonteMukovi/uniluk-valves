import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { listDomainesAdmin, listFilieresAdmin } from "@/lib/data/admin-reference";
import { UsersAdminPanel, type UserRow } from "@/components/dashboard/users-admin-panel";

export default async function UtilisateursPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canManageUsers(session)) redirect("/dashboard");

  await connectDB();
  const [users, domaines, filieresRaw] = await Promise.all([
    User.find({})
      .select("nom email role matricule filiereId domainesIds createdAt")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean(),
    listDomainesAdmin(),
    listFilieresAdmin(),
  ]);

  const rows: UserRow[] = users.map((u) => ({
    id: u._id.toString(),
    nom: u.nom,
    email: u.email,
    role: u.role,
    matricule: u.matricule ?? null,
    filiereId: u.filiereId?.toString() ?? null,
    domainesIds: (u.domainesIds ?? []).map((d) => d.toString()),
  }));

  const filieres = filieresRaw.map((f) => ({
    _id: f._id,
    nom: f.nom,
    code: f.code,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Utilisateurs</h1>
        <p className="text-muted-foreground">
          Création, modification, suppression et affectations filières / domaines.
        </p>
      </div>

      <UsersAdminPanel initialUsers={rows} domaines={domaines} filieres={filieres} />
    </div>
  );
}
