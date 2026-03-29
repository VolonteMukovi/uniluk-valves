"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type FiliereOpt = { _id: string; nom: string; code: string };

export type AssignedFiliere = { id: string; nom: string; code: string };

export function CommunicationCreateForm({
  filieres,
  allowedFiliereIds,
  isAdmin,
  assignedFiliere,
}: {
  filieres: FiliereOpt[];
  allowedFiliereIds: string[] | null;
  isAdmin: boolean;
  assignedFiliere?: AssignedFiliere | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options =
    allowedFiliereIds === null
      ? filieres
      : filieres.filter((f) => allowedFiliereIds.includes(f._id));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setError(null);
    const fd = new FormData(form);
    const filiereRaw = assignedFiliere
      ? assignedFiliere.id
      : String(fd.get("filiereId") ?? "").trim();
    const body = {
      titre: String(fd.get("titre") ?? "").trim(),
      description: String(fd.get("description") ?? "").trim(),
      type: "communication" as const,
      filiereId: filiereRaw.length ? filiereRaw : null,
    };
    const res = await fetch("/api/publications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Impossible d’enregistrer.");
      return;
    }
    form.reset();
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Nouvelle communication</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titre">Titre</Label>
            <Input id="titre" name="titre" required placeholder="Objet de l’annonce" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Contenu</Label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="flex w-full rounded-xl border border-input bg-background px-4 py-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Texte visible sur le site public…"
            />
          </div>
          {assignedFiliere ? (
            <div className="space-y-2">
              <Label>Filière</Label>
              <p className="rounded-xl border border-border/60 bg-muted/40 px-3 py-2.5 text-sm font-medium">
                {assignedFiliere.nom}{" "}
                <span className="text-muted-foreground">({assignedFiliere.code})</span>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Annonce rattachée à votre filière (définie par l’administration).
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="filiereId">Filière</Label>
              <select
                id="filiereId"
                name="filiereId"
                required={!isAdmin}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isAdmin ? <option value="">Communication générale (toutes filières)</option> : null}
                {!isAdmin ? <option value="">— Choisir —</option> : null}
                {options.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.nom} ({f.code})
                  </option>
                ))}
              </select>
              {isAdmin ? (
                <p className="text-xs text-muted-foreground">
                  Laissez « générale » pour une annonce sans filière ciblée.
                </p>
              ) : null}
            </div>
          )}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Publication…" : "Publier"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
