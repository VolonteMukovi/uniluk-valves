import { connectDB } from "@/lib/mongodb";
import Publication from "@/models/Publication";
import Horaire from "@/models/Horaire";
import User from "@/models/User";

export type SearchResult =
  | {
      kind: "publication";
      id: string;
      titre: string;
      type: string;
      excerpt: string;
    }
  | {
      kind: "horaire";
      id: string;
      label: string;
      excerpt: string;
    }
  | {
      kind: "user";
      id: string;
      nom: string;
      email: string;
      role: string;
    };

export async function dashboardSearch(params: {
  q: string;
  role: "admin" | "secretaire" | "etudiant";
}): Promise<SearchResult[]> {
  const raw = params.q.trim();
  if (raw.length < 2) return [];

  const conn = await connectDB();
  if (!conn) return [];

  const esc = raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rx = new RegExp(esc, "i");

  const [pubs, horaires] = await Promise.all([
    Publication.find({
      $or: [{ titre: rx }, { description: rx }],
    })
      .sort({ createdAt: -1 })
      .limit(15)
      .select("titre description type")
      .lean(),
    Horaire.find({})
      .sort({ createdAt: -1 })
      .limit(30)
      .populate("filiereId", "nom code")
      .lean(),
  ]);

  const horaireHits = horaires.filter((h) => {
    const pop = h.filiereId as unknown as { nom?: string; code?: string } | null;
    const label = `${pop && typeof pop === "object" ? pop.nom ?? "" : ""} ${pop && typeof pop === "object" ? pop.code ?? "" : ""}`;
    return rx.test(label) || rx.test(h.fichier);
  });

  const results: SearchResult[] = [];

  for (const p of pubs) {
    results.push({
      kind: "publication",
      id: p._id.toString(),
      titre: p.titre,
      type: p.type,
      excerpt: (p.description ?? "").slice(0, 120),
    });
  }

  for (const h of horaireHits.slice(0, 10)) {
    const pop = h.filiereId as unknown as { nom?: string; code?: string } | null;
    const label =
      pop && typeof pop === "object"
        ? `${pop.nom ?? ""} (${pop.code ?? ""})`
        : "Horaire";
    results.push({
      kind: "horaire",
      id: h._id.toString(),
      label,
      excerpt: h.fichier,
    });
  }

  if (params.role === "admin") {
    const users = await User.find({
      $or: [{ nom: rx }, { email: rx }, { matricule: rx }],
    })
      .select("nom email role")
      .limit(8)
      .lean();
    for (const u of users) {
      results.push({
        kind: "user",
        id: u._id.toString(),
        nom: u.nom,
        email: u.email,
        role: u.role,
      });
    }
  }

  return results;
}
