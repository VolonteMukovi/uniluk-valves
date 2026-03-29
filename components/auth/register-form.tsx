"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export type FiliereOption = { _id: string; nom: string; code: string };

export function RegisterForm({ filieres }: { filieres: FiliereOption[] }) {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [matricule, setMatricule] = useState("");
  const [filiereId, setFiliereId] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom,
        email,
        password,
        matricule: matricule.trim() || null,
        filiereId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Inscription impossible.");
      return;
    }
    router.push("/login?registered=1");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="reg-nom">Nom complet</Label>
        <Input
          id="reg-nom"
          name="nom"
          autoComplete="name"
          required
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Prénom Nom"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-email">Email</Label>
        <Input
          id="reg-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="vous@exemple.cd"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-mat">Matricule (optionnel)</Label>
        <Input
          id="reg-mat"
          name="matricule"
          autoComplete="off"
          value={matricule}
          onChange={(e) => setMatricule(e.target.value)}
          placeholder="Ex. ETU-2024-001"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-fil">Filière</Label>
        <select
          id="reg-fil"
          name="filiereId"
          required
          value={filiereId}
          onChange={(e) => setFiliereId(e.target.value)}
          className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">— Choisir une filière —</option>
          {filieres.map((f) => (
            <option key={f._id} value={f._id}>
              {f.nom} ({f.code})
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-pwd">Mot de passe</Label>
        <Input
          id="reg-pwd"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-pwd2">Confirmer le mot de passe</Label>
        <Input
          id="reg-pwd2"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button type="submit" className="w-full rounded-full" disabled={loading || filieres.length === 0}>
        {loading ? "Création du compte…" : "Créer mon compte"}
      </Button>
      {filieres.length === 0 ? (
        <p className="text-center text-xs text-muted-foreground">
          Aucune filière disponible pour le moment. Contactez l’administration.
        </p>
      ) : null}
      <p className="text-center text-sm text-muted-foreground">
        Déjà un compte ?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
