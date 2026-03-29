"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUploadControl } from "@/components/dashboard/file-upload-control";

type FiliereOpt = { _id: string; nom: string; code: string };

export type AssignedFiliere = { id: string; nom: string; code: string };

export function HoraireCreateForm({
  filieres,
  allowedFiliereIds,
  assignedFiliere,
}: {
  filieres: FiliereOpt[];
  allowedFiliereIds: string[] | null;
  /** Secrétaire : pas de liste déroulante, filière imposée par le profil. */
  assignedFiliere?: AssignedFiliere | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fichier, setFichier] = useState("");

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
    const body = {
      filiereId: assignedFiliere?.id ?? String(fd.get("filiereId") ?? ""),
      fichier: fichier.trim() || String(fd.get("fichier") ?? "").trim(),
      dateDebut: String(fd.get("dateDebut") ?? ""),
      dateFin: String(fd.get("dateFin") ?? ""),
    };
    const res = await fetch("/api/horaires", {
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
    setFichier("");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Nouvel horaire</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor={assignedFiliere ? "filiere-ro" : "filiereId"}>Filière</Label>
            {assignedFiliere ? (
              <p
                id="filiere-ro"
                className="rounded-xl border border-border/60 bg-muted/40 px-3 py-2.5 text-sm font-medium"
              >
                {assignedFiliere.nom}{" "}
                <span className="text-muted-foreground">({assignedFiliere.code})</span>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Rattachement défini par l’administration — non modifiable ici.
                </span>
              </p>
            ) : (
              <select
                id="filiereId"
                name="filiereId"
                required
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">— Choisir —</option>
                {options.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.nom} ({f.code})
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="sm:col-span-2">
            <FileUploadControl
              label="Fichier (PDF ou image)"
              name="fichier"
              value={fichier}
              onChange={setFichier}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dateDebut">Date début</Label>
            <Input id="dateDebut" name="dateDebut" type="date" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dateFin">Date fin</Label>
            <Input id="dateFin" name="dateFin" type="date" required />
          </div>
          {error ? (
            <p className="text-sm text-red-600 sm:col-span-2">{error}</p>
          ) : null}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Enregistrement…" : "Publier l’horaire"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
