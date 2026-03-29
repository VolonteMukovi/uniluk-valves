import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connexion à l’espace UNILUK.",
};

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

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
          href="/"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          Retour au site
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 pb-16 pt-8">
        <div className="w-full max-w-md rounded-3xl border border-border/60 bg-white p-8 shadow-lg">
          <h1 className="text-2xl font-bold tracking-tight">Connexion</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Email et mot de passe. Les étudiants peuvent{" "}
            <Link href="/inscription" className="font-medium text-primary hover:underline">
              créer un compte
            </Link>
            ; les comptes staff sont gérés par l’administration.
          </p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Pas encore de compte étudiant ?{" "}
            <Link href="/inscription" className="font-semibold text-primary hover:underline">
              S’inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
