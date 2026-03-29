"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ProfileForm({
  initialNom,
  initialEmail,
  role,
}: {
  initialNom: string;
  initialEmail: string;
  role: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setError(null);
    setOk(false);
    const fd = new FormData(form);
    const body: Record<string, string> = {
      nom: String(fd.get("nom") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
    };
    const pwd = String(fd.get("password") ?? "").trim();
    const cur = String(fd.get("currentPassword") ?? "").trim();
    if (pwd.length > 0) {
      body.password = pwd;
      body.currentPassword = cur;
    }
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Erreur");
      return;
    }
    setOk(true);
    (form.querySelector('[name="password"]') as HTMLInputElement).value = "";
    (form.querySelector('[name="currentPassword"]') as HTMLInputElement).value = "";
    router.refresh();
    if (body.email && body.email !== initialEmail) {
      await signOut({ callbackUrl: "/login" });
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Mon profil</CardTitle>
          <Badge variant="secondary" className="capitalize">
            {role}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="max-w-md space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pnom">Nom affiché</Label>
            <Input id="pnom" name="nom" required defaultValue={initialNom} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pemail">Email</Label>
            <Input id="pemail" name="email" type="email" required defaultValue={initialEmail} />
          </div>
          <div className="space-y-2 border-t border-border/60 pt-4">
            <p className="text-sm font-medium">Changer le mot de passe</p>
            <Label htmlFor="pcur">Mot de passe actuel</Label>
            <Input id="pcur" name="currentPassword" type="password" autoComplete="current-password" />
            <Label htmlFor="ppwd">Nouveau mot de passe</Label>
            <Input id="ppwd" name="password" type="password" minLength={6} autoComplete="new-password" />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {ok ? (
            <p className="text-sm text-emerald-700">Profil mis à jour.</p>
          ) : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
