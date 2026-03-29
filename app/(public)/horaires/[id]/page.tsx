import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { getPublicHoraireById } from "@/lib/data/public";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AuthorCredit } from "@/components/public/author-credit";
import { HorairePeriodeBadge } from "@/components/public/horaire-periode-badge";

export const revalidate = 60;

type PageProps = { params: Promise<{ id: string }> };

function formatRange(from: string, to: string) {
  const a = new Date(from);
  const b = new Date(to);
  return (
    a.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) +
    " — " +
    b.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const h = await getPublicHoraireById(id);
  if (!h) return { title: "Horaire introuvable" };
  const label = h.filiere?.nom ?? "Horaire";
  return {
    title: `${label} — Horaires`,
    description: `Période : ${formatRange(h.dateDebut, h.dateFin)}`,
  };
}

export default async function HoraireDetailPage({ params }: PageProps) {
  const { id } = await params;
  const h = await getPublicHoraireById(id);
  if (!h) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/horaires"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden />
        Retour aux horaires
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {h.filiere ? <Badge variant="secondary">{h.filiere.code}</Badge> : null}
          <HorairePeriodeBadge periode={h.periodeCalendrier} />
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {h.filiere?.nom ?? "Horaire"}
          </h1>
        </div>
        <p className="text-lg text-muted-foreground">{formatRange(h.dateDebut, h.dateFin)}</p>
        <AuthorCredit auteur={h.auteur} className="mt-2" />
      </header>

      <div className="mt-10 rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">
          Téléchargez ou ouvrez le document officiel (PDF ou autre) dans un nouvel onglet.
        </p>
        <Button className="mt-6 gap-2" size="lg" asChild>
          <a href={h.fichier} target="_blank" rel="noopener noreferrer">
            <FileDown className="size-4 shrink-0" />
            Télécharger / ouvrir le document
          </a>
        </Button>
      </div>
    </div>
  );
}
