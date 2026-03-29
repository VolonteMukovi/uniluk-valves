"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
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

export type UserRow = {
  id: string;
  nom: string;
  email: string;
  role: string;
  matricule: string | null;
  filiereId: string | null;
  domainesIds: string[];
};

type DomaineOpt = { id: string; nom: string };
type FiliereOpt = { _id: string; nom: string; code: string };

export function UsersAdminPanel({
  initialUsers,
  domaines,
  filieres,
}: {
  initialUsers: UserRow[];
  domaines: DomaineOpt[];
  filieres: FiliereOpt[];
}) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<UserRow | null>(null);
  const [del, setDel] = useState<UserRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function createUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setErr(null);
    const fd = new FormData(form);
    const domainesIds = domaines
      .filter((d) => fd.get(`dom_${d.id}`) === "on")
      .map((d) => d.id);
    const body = {
      nom: String(fd.get("nom")),
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      role: String(fd.get("role")),
      matricule: String(fd.get("matricule") || "") || null,
      filiereId: String(fd.get("filiereId") || "") || null,
      domainesIds,
    };
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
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

  async function saveUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    setLoading(true);
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const domainesIds = domaines
      .filter((d) => fd.get(`edom_${d.id}`) === "on")
      .map((d) => d.id);
    const pwd = String(fd.get("password") || "").trim();
    const body: Record<string, unknown> = {
      nom: String(fd.get("nom")),
      email: String(fd.get("email")),
      role: String(fd.get("role")),
      matricule: String(fd.get("matricule") || "") || null,
      filiereId: String(fd.get("filiereId") || "") || null,
      domainesIds,
    };
    if (pwd.length >= 6) body.password = pwd;
    const res = await fetch(`/api/users/${edit.id}`, {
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
    const res = await fetch(`/api/users/${del.id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Erreur");
      return;
    }
    setDel(null);
    router.refresh();
  }

  function UserFormFields({
    prefix,
    u,
  }: {
    prefix: "c" | "e";
    u?: UserRow;
  }) {
    const isEdit = prefix === "e";
    return (
      <>
        <div className="space-y-2">
          <Label htmlFor={`${prefix}nom`}>Nom</Label>
          <Input id={`${prefix}nom`} name="nom" required defaultValue={u?.nom} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${prefix}email`}>Email</Label>
          <Input
            id={`${prefix}email`}
            name="email"
            type="email"
            required
            defaultValue={u?.email}
          />
        </div>
        {!isEdit ? (
          <div className="space-y-2">
            <Label htmlFor={`${prefix}pwd`}>Mot de passe</Label>
            <Input id={`${prefix}pwd`} name="password" type="password" required minLength={6} />
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor={`${prefix}pwd`}>Nouveau mot de passe (optionnel)</Label>
            <Input id={`${prefix}pwd`} name="password" type="password" minLength={6} />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor={`${prefix}role`}>Rôle</Label>
          <select
            id={`${prefix}role`}
            name="role"
            required
            defaultValue={u?.role ?? "etudiant"}
            className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="etudiant">étudiant</option>
            <option value="secretaire">secrétaire</option>
            <option value="admin">admin</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${prefix}mat`}>Matricule</Label>
          <Input id={`${prefix}mat`} name="matricule" defaultValue={u?.matricule ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${prefix}fil`}>Filière (étudiant &amp; secrétaire)</Label>
          <select
            id={`${prefix}fil`}
            name="filiereId"
            defaultValue={u?.filiereId ?? ""}
            className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="">—</option>
            {filieres.map((f) => (
              <option key={f._id} value={f._id}>
                {f.nom} ({f.code})
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Pour un <strong>secrétaire</strong> : obligatoire — même filière que pour les publications
            automatiques ; doit appartenir à l’un des domaines cochés ci-dessous.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Domaines (secrétaire)</p>
          <div className="max-h-36 space-y-2 overflow-y-auto rounded-xl border border-border/60 p-3">
            {domaines.map((d) => (
              <label key={d.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name={isEdit ? `edom_${d.id}` : `dom_${d.id}`}
                  defaultChecked={u?.domainesIds.includes(d.id)}
                />
                {d.nom}
              </label>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => { setCreateOpen(true); setErr(null); }}>
          <Plus className="mr-2 size-4" />
          Nouvel utilisateur
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border/60 text-muted-foreground">
              <th className="p-4 font-medium">Nom</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Rôle</th>
              <th className="p-4 font-medium">Matricule</th>
              <th className="w-12 p-4" />
            </tr>
          </thead>
          <tbody>
            {initialUsers.map((u) => (
              <tr key={u.id} className="border-b border-border/40">
                <td className="p-4 font-medium">{u.nom}</td>
                <td className="p-4 text-muted-foreground">{u.email}</td>
                <td className="p-4">
                  <Badge variant="outline" className="capitalize">
                    {u.role}
                  </Badge>
                </td>
                <td className="p-4 text-muted-foreground">{u.matricule ?? "—"}</td>
                <td className="p-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full" type="button">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setEdit(u);
                          setErr(null);
                        }}
                      >
                        <Pencil className="mr-2 size-4" /> Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => setDel(u)}>
                        <Trash2 className="mr-2 size-4" /> Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nouvel utilisateur</DialogTitle>
          </DialogHeader>
          <form onSubmit={createUser} className="space-y-4">
            <UserFormFields prefix="c" />
            {err ? <p className="text-sm text-red-600">{err}</p> : null}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier l’utilisateur</DialogTitle>
          </DialogHeader>
          {edit ? (
            <form onSubmit={saveUser} className="space-y-4">
              <UserFormFields prefix="e" u={edit} />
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
            <DialogTitle>Supprimer {del?.nom} ?</DialogTitle>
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
    </div>
  );
}
