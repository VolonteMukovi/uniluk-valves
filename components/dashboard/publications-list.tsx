"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Textarea } from "@/components/ui/textarea";
import { FileUploadControl } from "@/components/dashboard/file-upload-control";
import type { DashboardPublicationRow } from "@/lib/data/dashboard-lists";
import { AuthorCredit } from "@/components/public/author-credit";

type FiliereOpt = { _id: string; nom: string; code: string };
type CatOpt = { id: string; nom: string };

export function PublicationsList({
  items,
  type,
  filieres,
  categories,
  allowedFiliereIds,
  isAdmin,
  lockFiliereOnEdit,
}: {
  items: DashboardPublicationRow[];
  type: "communication" | "scientifique";
  filieres: FiliereOpt[];
  categories: CatOpt[];
  allowedFiliereIds: string[] | null;
  isAdmin: boolean;
  lockFiliereOnEdit?: boolean;
}) {
  const router = useRouter();
  const [edit, setEdit] = useState<DashboardPublicationRow | null>(null);
  const [del, setDel] = useState<DashboardPublicationRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [cover, setCover] = useState("");

  const filiereOptions =
    allowedFiliereIds === null
      ? filieres
      : filieres.filter((f) => allowedFiliereIds.includes(f._id));

  function openEdit(p: DashboardPublicationRow) {
    setEdit(p);
    setCover(p.images[0] ?? "");
    setErr(null);
  }

  async function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    setLoading(true);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {
      titre: String(fd.get("titre")),
      description: String(fd.get("description")),
      status: String(fd.get("status")),
    };
    if (!lockFiliereOnEdit) {
      const filiereVal = String(fd.get("filiereId") ?? "");
      body.filiereId = filiereVal === "" ? null : filiereVal;
    }
    if (type === "scientifique") {
      const cat = String(fd.get("categorieId") ?? "");
      body.categorieId = cat === "" ? null : cat;
      const img = cover.trim();
      body.images = img ? [img] : [];
    }
    const res = await fetch(`/api/publications/${edit._id}`, {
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
    const res = await fetch(`/api/publications/${del._id}`, { method: "DELETE" });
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
    return <p className="text-sm text-muted-foreground">Aucun élément.</p>;
  }

  return (
    <>
      <ul className="divide-y divide-border/60">
        {items.map((p) => (
          <li key={p._id} className="flex flex-col gap-2 py-4 sm:flex-row sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{p.status}</Badge>
                {p.filiere ? (
                  <Badge variant="outline">{p.filiere.code}</Badge>
                ) : (
                  <Badge variant="outline">Général</Badge>
                )}
                <time className="text-xs text-muted-foreground" dateTime={p.createdAt}>
                  {new Date(p.createdAt).toLocaleString("fr-FR")}
                </time>
              </div>
              <p className="mt-2 font-medium">{p.titre}</p>
              <AuthorCredit auteur={p.auteur} className="mt-1" />
              {p.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
              ) : null}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0 rounded-full" type="button">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openEdit(p)}>
                  <Pencil className="mr-2 size-4" /> Modifier
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600" onClick={() => setDel(p)}>
                  <Trash2 className="mr-2 size-4" /> Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier</DialogTitle>
          </DialogHeader>
          {edit ? (
            <form onSubmit={saveEdit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pt">Titre</Label>
                <Input id="pt" name="titre" required defaultValue={edit.titre} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pd">Contenu</Label>
                <Textarea id="pd" name="description" rows={4} defaultValue={edit.description} />
              </div>
              {lockFiliereOnEdit ? (
                <div className="space-y-2">
                  <Label>Filière</Label>
                  <p className="rounded-xl border border-border/60 bg-muted/40 px-3 py-2 text-sm">
                    {edit.filiere ? (
                      <>
                        {edit.filiere.nom}{" "}
                        <span className="text-muted-foreground">({edit.filiere.code})</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Général</span>
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="pf">Filière</Label>
                  <select
                    id="pf"
                    name="filiereId"
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    defaultValue={edit.filiereId ?? ""}
                  >
                    {type === "communication" && isAdmin ? (
                      <option value="">Général</option>
                    ) : null}
                    {type === "scientifique" ? <option value="">Général</option> : null}
                    {filiereOptions.map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.nom} ({f.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {type === "scientifique" ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="pc">Catégorie</Label>
                    <select
                      id="pc"
                      name="categorieId"
                      className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                      defaultValue={edit.categorieId ?? ""}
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
                    label="Image de couverture"
                    name="cov"
                    value={cover}
                    onChange={setCover}
                    required={false}
                  />
                </>
              ) : null}
              <div className="space-y-2">
                <Label htmlFor="pst">Statut</Label>
                <select
                  id="pst"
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
            <DialogTitle>Supprimer cette publication ?</DialogTitle>
          </DialogHeader>
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDel(null)}>
              Annuler
            </Button>
            <Button type="button" disabled={loading} onClick={confirmDelete}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
