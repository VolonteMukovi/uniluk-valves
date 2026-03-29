import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Filiere from "@/models/Filiere";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Inscription étudiant",
  description: "Créer un compte étudiant sur la plateforme UNILUK.",
};

export default async function InscriptionPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  const conn = await connectDB();
  const filieres =
    conn ?
      await Filiere.find({}).select("nom code").sort({ nom: 1 }).lean()
    : [];

  const options = filieres.map((f) => ({
    _id: f._id.toString(),
    nom: f.nom,
    code: f.code,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
            U
          </span>
          UNILUK
        </Link>
        <Link
          href="/login"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          Connexion
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 pb-16 pt-8">
        <div className="w-full max-w-md rounded-3xl border border-border/60 bg-white p-8 shadow-lg">
          <h1 className="text-2xl font-bold tracking-tight">Inscription étudiant</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Créez un compte pour accéder à l’espace personnel (horaires filtrés, tableau de bord).
            Les comptes secrétaires et administrateurs sont créés par l’administration.
          </p>
          <div className="mt-8">
            <RegisterForm filieres={options} />
          </div>
        </div>
      </div>
    </div>
  );
}
