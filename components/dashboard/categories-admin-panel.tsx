"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type CatRow = { id: string; nom: string; description: string };

export function CategoriesAdminPanel({ categories }: { categories: CatRow[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<CatRow | null>(null);
  const [del, setDel] = useState<CatRow | null>(null);

  async function postCat(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setErr(null);
    const fd = new FormData(form);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: String(fd.get("nom")),
        description: String(fd.get("description") || ""),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    form.reset();
    setCreateOpen(false);
    router.refresh();
  }

  async function patchCat(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    setLoading(true);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/categories/${edit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: String(fd.get("nom")),
        description: String(fd.get("description") || ""),
      }),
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

  async function deleteCat() {
    if (!del) return;
    setLoading(true);
    const res = await fetch(`/api/categories/${del.id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setDel(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {err ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {err}
        </p>
      ) : null}

      <div className="flex justify-end">
        <Button type="button" onClick={() => { setCreateOpen(true); setErr(null); }}>
          <Plus className="mr-2 size-4" /> Nouvelle catégorie
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Catégories scientifiques</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {categories.map((c) => (
              <li
                key={c.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-slate-50/80 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{c.nom}</p>
                  {c.description ? (
                    <p className="text-sm text-muted-foreground">{c.description}</p>
                  ) : null}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full shrink-0" type="button">
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setEdit(c);
                        setErr(null);
                      }}
                    >
                      <Pencil className="mr-2 size-4" /> Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600" onClick={() => setDel(c)}>
                      <Trash2 className="mr-2 size-4" /> Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle catégorie</DialogTitle>
          </DialogHeader>
          <form onSubmit={postCat} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cn">Nom</Label>
              <Input id="cn" name="nom" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cd">Description</Label>
              <Textarea id="cd" name="description" rows={3} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier</DialogTitle>
          </DialogHeader>
          {edit ? (
            <form onSubmit={patchCat} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cen">Nom</Label>
                <Input id="cen" name="nom" required defaultValue={edit.nom} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ced">Description</Label>
                <Textarea
                  id="ced"
                  name="description"
                  rows={3}
                  defaultValue={edit.description}
                />
              </div>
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
            <DialogTitle>Supprimer cette catégorie ?</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDel(null)}>
              Annuler
            </Button>
            <Button type="button" disabled={loading} onClick={deleteCat}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
