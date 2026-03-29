"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUploadControl } from "@/components/dashboard/file-upload-control";

type FiliereOpt = { _id: string; nom: string; code: string };
type CatOpt = { id: string; nom: string };

export type AssignedFiliere = { id: string; nom: string; code: string };

export function PublicationCreateForm({
  filieres,
  categories,
  allowedFiliereIds,
  assignedFiliere,
}: {
  filieres: FiliereOpt[];
  categories: CatOpt[];
  allowedFiliereIds: string[] | null;
  assignedFiliere?: AssignedFiliere | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cover, setCover] = useState("");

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
    const catRaw = String(fd.get("categorieId") ?? "").trim();
    const img = cover.trim();
    const body = {
      titre: String(fd.get("titre") ?? "").trim(),
      description: String(fd.get("description") ?? "").trim(),
      type: "scientifique" as const,
      filiereId: filiereRaw.length ? filiereRaw : null,
      categorieId: catRaw.length ? catRaw : null,
      images: img ? [img] : [],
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
    setCover("");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Nouvelle publication</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titre">Titre</Label>
            <Input id="titre" name="titre" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Résumé / contenu</Label>
            <Textarea id="description" name="description" rows={4} />
          </div>
          {assignedFiliere ? (
            <div className="space-y-2">
              <Label>Filière</Label>
              <p className="rounded-xl border border-border/60 bg-muted/40 px-3 py-2.5 text-sm font-medium">
                {assignedFiliere.nom}{" "}
                <span className="text-muted-foreground">({assignedFiliere.code})</span>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Publication rattachée à votre filière (définie par l’administration).
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="filiereId">Filière (optionnel)</Label>
              <select
                id="filiereId"
                name="filiereId"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm"
              >
                <option value="">Général</option>
                {options.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.nom} ({f.code})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="categorieId">Catégorie</Label>
            <select
              id="categorieId"
              name="categorieId"
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-sm"
            >
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>
          <FileUploadControl
            label="Image de couverture (optionnel)"
            name="image"
            value={cover}
            onChange={setCover}
            required={false}
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Publication…" : "Publier"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
