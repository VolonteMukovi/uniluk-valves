import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default async function ProfilPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  await connectDB();
  const u = await User.findById(session.user.id).select("nom email role").lean();
  if (!u) redirect("/login");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profil</h1>
        <p className="text-muted-foreground">Nom, email et mot de passe de votre compte.</p>
      </div>

      <ProfileForm
        initialNom={u.nom}
        initialEmail={u.email}
        role={u.role}
      />
    </div>
  );
}
