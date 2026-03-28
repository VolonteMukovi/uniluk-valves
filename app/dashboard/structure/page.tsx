import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { listDomainesAdmin, listFilieresAdmin } from "@/lib/data/admin-reference";
import { StructureAdminPanel } from "@/components/dashboard/structure-admin-panel";

export default async function StructurePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canManageUsers(session)) redirect("/dashboard");

  await connectDB();
  const [domaines, filieres, users] = await Promise.all([
    listDomainesAdmin(),
    listFilieresAdmin(),
    User.find({})
      .select("nom email")
      .sort({ nom: 1 })
      .limit(300)
      .lean(),
  ]);

  const userOpts = users.map((u) => ({
    id: u._id.toString(),
    nom: u.nom,
    email: u.email,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Domaines &amp; filières</h1>
        <p className="text-muted-foreground">
          Structure académique : CRUD domaines, filières et responsables pédagogiques.
        </p>
      </div>

      <StructureAdminPanel domaines={domaines} filieres={filieres} users={userOpts} />
    </div>
  );
}
