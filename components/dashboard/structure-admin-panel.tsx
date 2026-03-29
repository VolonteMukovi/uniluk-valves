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

type DomaineRow = { id: string; nom: string; description: string };
type FiliereRow = {
  _id: string;
  nom: string;
  code: string;
  domaineId: string;
  responsableId: string | null;
};
type UserOpt = { id: string; nom: string; email: string };

export function StructureAdminPanel({
  domaines,
  filieres,
  users,
}: {
  domaines: DomaineRow[];
  filieres: FiliereRow[];
  users: UserOpt[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [dCreate, setDCreate] = useState(false);
  const [dEdit, setDEdit] = useState<DomaineRow | null>(null);
  const [dDel, setDDel] = useState<DomaineRow | null>(null);

  const [fCreate, setFCreate] = useState(false);
  const [fEdit, setFEdit] = useState<FiliereRow | null>(null);
  const [fDel, setFDel] = useState<FiliereRow | null>(null);

  async function postDomaine(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setErr(null);
    const fd = new FormData(form);
    const res = await fetch("/api/domaines", {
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
    setDCreate(false);
    router.refresh();
  }

  async function patchDomaine(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dEdit) return;
    setLoading(true);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/domaines/${dEdit.id}`, {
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
    setDEdit(null);
    router.refresh();
  }

  async function deleteDomaine() {
    if (!dDel) return;
    setLoading(true);
    const res = await fetch(`/api/domaines/${dDel.id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setDDel(null);
    router.refresh();
  }

  async function postFiliere(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setErr(null);
    const fd = new FormData(form);
    const res = await fetch("/api/filieres", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: String(fd.get("nom")),
        code: String(fd.get("code")),
        domaineId: String(fd.get("domaineId")),
        responsableId: String(fd.get("responsableId") || "") || null,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    form.reset();
    setFCreate(false);
    router.refresh();
  }

  async function patchFiliere(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!fEdit) return;
    setLoading(true);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/filieres/${fEdit._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: String(fd.get("nom")),
        code: String(fd.get("code")),
        domaineId: String(fd.get("domaineId")),
        responsableId: String(fd.get("responsableId") || "") || null,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setFEdit(null);
    router.refresh();
  }

  async function deleteFiliere() {
    if (!fDel) return;
    setLoading(true);
    const res = await fetch(`/api/filieres/${fDel._id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setFDel(null);
    router.refresh();
  }

  return (
    <div className="space-y-10">
      {err ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {err}
        </p>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Domaines</CardTitle>
          <Button type="button" size="sm" onClick={() => { setDCreate(true); setErr(null); }}>
            <Plus className="mr-1 size-4" /> Ajouter
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {domaines.map((d) => (
              <li
                key={d.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-slate-50/80 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{d.nom}</p>
                  {d.description ? (
                    <p className="text-sm text-muted-foreground">{d.description}</p>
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
                        setDEdit(d);
                        setErr(null);
                      }}
                    >
                      <Pencil className="mr-2 size-4" /> Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600" onClick={() => setDDel(d)}>
                      <Trash2 className="mr-2 size-4" /> Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Filières</CardTitle>
          <Button type="button" size="sm" onClick={() => { setFCreate(true); setErr(null); }}>
            <Plus className="mr-1 size-4" /> Ajouter
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {filieres.map((f) => {
              const dom = domaines.find((d) => d.id === f.domaineId);
              return (
                <li
                  key={f._id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-slate-50/80 px-4 py-3"
                >
                  <div>
                    <p className="font-medium">
                      {f.nom}{" "}
                      <span className="font-mono text-sm text-muted-foreground">({f.code})</span>
                    </p>
                    <p className="text-sm text-muted-foreground">{dom?.nom ?? "Domaine"}</p>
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
                          setFEdit(f);
                          setErr(null);
                        }}
                      >
                        <Pencil className="mr-2 size-4" /> Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => setFDel(f)}>
                        <Trash2 className="mr-2 size-4" /> Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <Dialog open={dCreate} onOpenChange={setDCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau domaine</DialogTitle>
          </DialogHeader>
          <form onSubmit={postDomaine} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dn">Nom</Label>
              <Input id="dn" name="nom" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dd">Description</Label>
              <Textarea id="dd" name="description" rows={3} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDCreate(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!dEdit} onOpenChange={(o) => !o && setDEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le domaine</DialogTitle>
          </DialogHeader>
          {dEdit ? (
            <form onSubmit={patchDomaine} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="den">Nom</Label>
                <Input id="den" name="nom" required defaultValue={dEdit.nom} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ded">Description</Label>
                <Textarea
                  id="ded"
                  name="description"
                  rows={3}
                  defaultValue={dEdit.description}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDEdit(null)}>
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

      <Dialog open={!!dDel} onOpenChange={(o) => !o && setDDel(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer ce domaine ?</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDDel(null)}>
              Annuler
            </Button>
            <Button type="button" disabled={loading} onClick={deleteDomaine}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={fCreate} onOpenChange={setFCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle filière</DialogTitle>
          </DialogHeader>
          <form onSubmit={postFiliere} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fn">Nom</Label>
              <Input id="fn" name="nom" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fc">Code</Label>
              <Input id="fc" name="code" required placeholder="ex. INFO" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fd">Domaine</Label>
              <select
                id="fd"
                name="domaineId"
                required
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {domaines.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nom}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fr">Responsable (optionnel)</Label>
              <select
                id="fr"
                name="responsableId"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="">—</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nom} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFCreate(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!fEdit} onOpenChange={(o) => !o && setFEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la filière</DialogTitle>
          </DialogHeader>
          {fEdit ? (
            <form onSubmit={patchFiliere} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fen">Nom</Label>
                <Input id="fen" name="nom" required defaultValue={fEdit.nom} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fec">Code</Label>
                <Input id="fec" name="code" required defaultValue={fEdit.code} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fed">Domaine</Label>
                <select
                  id="fed"
                  name="domaineId"
                  required
                  defaultValue={fEdit.domaineId}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {domaines.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nom}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fer">Responsable</Label>
                <select
                  id="fer"
                  name="responsableId"
                  defaultValue={fEdit.responsableId ?? ""}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="">—</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nom} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setFEdit(null)}>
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

      <Dialog open={!!fDel} onOpenChange={(o) => !o && setFDel(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cette filière ?</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFDel(null)}>
              Annuler
            </Button>
            <Button type="button" disabled={loading} onClick={deleteFiliere}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
