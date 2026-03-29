"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileUploadControl } from "@/components/dashboard/file-upload-control";
import { AuthorCredit } from "@/components/public/author-credit";
import { HorairePeriodeBadge } from "@/components/public/horaire-periode-badge";
import type { DashboardHoraireRow } from "@/lib/data/dashboard-lists";

type FiliereOpt = { _id: string; nom: string; code: string };

export function HorairesList({
  items,
  filieres,
  allowedFiliereIds,
  lockFiliereOnEdit,
}: {
  items: DashboardHoraireRow[];
  filieres: FiliereOpt[];
  allowedFiliereIds: string[] | null;
  /** Secrétaire : la filière d’un horaire ne peut pas être changée depuis ce formulaire. */
  lockFiliereOnEdit?: boolean;
}) {
  const router = useRouter();
  const [edit, setEdit] = useState<DashboardHoraireRow | null>(null);
  const [del, setDel] = useState<DashboardHoraireRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [fichierEdit, setFichierEdit] = useState("");

  const filiereOptions =
    allowedFiliereIds === null
      ? filieres
      : filieres.filter((f) => allowedFiliereIds.includes(f._id));

  function openEdit(h: DashboardHoraireRow) {
    setEdit(h);
    setFichierEdit(h.fichier);
    setErr(null);
  }

  async function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    setLoading(true);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {
      fichier: fichierEdit.trim() || edit.fichier,
      dateDebut: String(fd.get("dateDebut")),
      dateFin: String(fd.get("dateFin")),
      status: String(fd.get("status")),
    };
    if (!lockFiliereOnEdit) {
      body.filiereId = String(fd.get("filiereId"));
    }
    const res = await fetch(`/api/horaires/${edit._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setEdit(null);
    router.refresh();
  }

  async function confirmDelete() {
    if (!del) return;
    setLoading(true);
    const res = await fetch(`/api/horaires/${del._id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setDel(null);
    router.refresh();
  }

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucun horaire enregistré.</p>;
  }

  return (
    <>
      <ul className="divide-y divide-border/60">
        {items.map((h) => (
          <li
            key={h._id}
            className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {h.filiere ? (
                  <Badge variant="secondary">{h.filiere.code}</Badge>
                ) : null}
                <HorairePeriodeBadge periode={h.periodeCalendrier} />
                <Badge variant={h.status === "actif" ? "outline" : "secondary"} title="Statut fiche (publication)">
                  Fiche : {h.status}
                </Badge>
              </div>
              <AuthorCredit auteur={h.auteur} className="mt-1" />
              <p className="mt-1 text-sm text-muted-foreground">
                {h.filiere?.nom ?? "—"} ·{" "}
                {new Date(h.dateDebut).toLocaleDateString("fr-FR")} —{" "}
                {new Date(h.dateFin).toLocaleDateString("fr-FR")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={h.fichier}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Fichier
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" type="button">
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEdit(h)}>
                    <Pencil className="mr-2 size-4" /> Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-red-600" onClick={() => setDel(h)}>
                    <Trash2 className="mr-2 size-4" /> Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier l’horaire</DialogTitle>
          </DialogHeader>
          {edit ? (
            <form onSubmit={saveEdit} className="space-y-4">
              {lockFiliereOnEdit ? (
                <div className="space-y-2">
                  <Label>Filière</Label>
                  <p className="rounded-xl border border-border/60 bg-muted/40 px-3 py-2 text-sm">
                    {edit.filiere?.nom ?? "—"}{" "}
                    <span className="text-muted-foreground">
                      ({edit.filiere?.code ?? edit.filiereId})
                    </span>
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="ef">Filière</Label>
                  <select
                    id="ef"
                    name="filiereId"
                    required
                    defaultValue={edit.filiereId}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {filiereOptions.map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.nom} ({f.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <FileUploadControl
                label="Fichier"
                name="xf"
                value={fichierEdit}
                onChange={setFichierEdit}
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="sd">Début</Label>
                  <Input
                    id="sd"
                    name="dateDebut"
                    type="date"
                    required
                    defaultValue={edit.dateDebut.slice(0, 10)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ed">Fin</Label>
                  <Input
                    id="ed"
                    name="dateFin"
                    type="date"
                    required
                    defaultValue={edit.dateFin.slice(0, 10)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="st">Statut</Label>
                <select
                  id="st"
                  name="status"
                  defaultValue={edit.status}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="actif">actif</option>
                  <option value="archiver">archiver</option>
                </select>
              </div>
              {err ? <p className="text-sm text-red-600">{err}</p> : null}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEdit(null)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                  Enregistrer
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cet horaire ?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Cette action est définitive.</p>
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDel(null)}>
              Annuler
            </Button>
            <Button type="button" variant="default" disabled={loading} onClick={confirmDelete}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
