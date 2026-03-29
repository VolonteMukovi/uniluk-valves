import Link from "next/link";
import { ArrowRight, CalendarDays, FileDown, GraduationCap, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthorCredit } from "@/components/public/author-credit";
import { HorairePeriodeBadge } from "@/components/public/horaire-periode-badge";
import type { HoraireListItem, PublicationListItem } from "@/lib/data/public";

function formatRange(from: string, to: string) {
  const a = new Date(from);
  const b = new Date(to);
  return (
    a.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) +
    " — " +
    b.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
  );
}

type Props = {
  horaires: HoraireListItem[];
  horairesTotal: number;
  communications: PublicationListItem[];
  communicationsTotal: number;
  publications: PublicationListItem[];
  publicationsTotal: number;
  previewLimit: number;
};

export function HomePreviewSections({
  horaires,
  horairesTotal,
  communications,
  communicationsTotal,
  publications,
  publicationsTotal,
  previewLimit,
}: Props) {
  return (
    <section
      className="border-t border-border/60 bg-gradient-to-b from-slate-50 to-white py-14 sm:py-16 lg:py-20"
      aria-label="Aperçu des contenus"
    >
      <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6">
        {/* Horaires */}
        <div className="space-y-6">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary shadow-sm">
                <CalendarDays className="size-5" />
              </span>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Horaires
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
                  Emplois du temps et documents par filière, les plus récents en premier.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 gap-1 self-start sm:self-auto" asChild>
              <Link href="/horaires">
                Tout voir
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </header>

          {horaires.length === 0 ? (
            <Card className="border-dashed border-border/80 bg-white/80">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Aucun horaire actif pour le moment.
              </CardContent>
            </Card>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {horaires.map((h) => (
                <li key={h._id}>
                  <Link
                    href={`/horaires/${h._id}`}
                    className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                  <Card className="h-full cursor-pointer border-border/60 bg-white/90 shadow-sm transition-shadow hover:shadow-md">
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {h.filiere ? <Badge variant="secondary">{h.filiere.code}</Badge> : null}
                        <HorairePeriodeBadge periode={h.periodeCalendrier} />
                        <CardTitle className="text-base font-semibold leading-snug">
                          {h.filiere?.nom ?? "Horaire"}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <AuthorCredit auteur={h.auteur} />
                      <p className="text-sm text-muted-foreground">{formatRange(h.dateDebut, h.dateFin)}</p>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                        <FileDown className="size-4 shrink-0" aria-hidden />
                        Voir le détail
                      </span>
                    </CardContent>
                  </Card>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {horairesTotal > previewLimit ? (
            <p className="text-center text-xs text-muted-foreground">
              + {horairesTotal - previewLimit} autre{horairesTotal - previewLimit > 1 ? "s" : ""} sur{" "}
              <Link href="/horaires" className="font-medium text-primary hover:underline">
                la page Horaires
              </Link>
            </p>
          ) : null}
        </div>

        {/* Communications */}
        <div className="space-y-6">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
                <Megaphone className="size-5" />
              </span>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Communications
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
                  Annonces officielles et informations importantes de l’université.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 gap-1 self-start sm:self-auto" asChild>
              <Link href="/communications">
                Tout voir
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </header>

          {communications.length === 0 ? (
            <Card className="border-dashed border-border/80 bg-white/80">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Aucune communication publiée pour le moment.
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-4">
              {communications.map((p) => (
                <li key={p._id}>
                  <Link
                    href={`/communications/${p._id}`}
                    className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                  <Card className="cursor-pointer border-border/60 bg-white/90 shadow-sm transition-shadow hover:shadow-md">
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>Officiel</Badge>
                        {p.filiere ? (
                          <Badge variant="outline">{p.filiere.code}</Badge>
                        ) : (
                          <Badge variant="secondary">Général</Badge>
                        )}
                        <time className="text-xs text-muted-foreground" dateTime={p.createdAt}>
                          {new Date(p.createdAt).toLocaleDateString("fr-FR", { dateStyle: "long" })}
                        </time>
                      </div>
                      <CardTitle className="text-lg leading-snug">{p.titre}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <AuthorCredit auteur={p.auteur} />
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {p.description || "—"}
                      </p>
                    </CardContent>
                  </Card>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {communicationsTotal > previewLimit ? (
            <p className="text-center text-xs text-muted-foreground">
              + {communicationsTotal - previewLimit} autre{communicationsTotal - previewLimit > 1 ? "s" : ""} sur{" "}
              <Link href="/communications" className="font-medium text-primary hover:underline">
                la page Communications
              </Link>
            </p>
          ) : null}
        </div>

        {/* Publications scientifiques */}
        <div className="space-y-6">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary shadow-sm">
                <GraduationCap className="size-5" />
              </span>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Publications
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
                  Travaux scientifiques et ressources partagées par la communauté.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 gap-1 self-start sm:self-auto" asChild>
              <Link href="/publications">
                Tout voir
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </header>

          {publications.length === 0 ? (
            <Card className="border-dashed border-border/80 bg-white/80">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Aucune publication pour le moment.
              </CardContent>
            </Card>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2">
              {publications.map((p) => (
                <li key={p._id}>
                  <Link
                    href={`/publications/${p._id}`}
                    className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                  <Card className="h-full cursor-pointer overflow-hidden border-border/60 bg-white/90 shadow-sm transition-shadow hover:shadow-md">
                    {p.images[0] ? (
                      <div className="relative aspect-video w-full overflow-hidden bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.images[0]}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ) : null}
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">Scientifique</Badge>
                        {p.categorie?.nom ? <Badge variant="outline">{p.categorie.nom}</Badge> : null}
                        {p.filiere ? <Badge variant="outline">{p.filiere.code}</Badge> : null}
                      </div>
                      <CardTitle className="text-base leading-snug">{p.titre}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <AuthorCredit auteur={p.auteur} />
                      <p className="line-clamp-3 text-sm text-muted-foreground">{p.description || "—"}</p>
                    </CardContent>
                  </Card>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {publicationsTotal > previewLimit ? (
            <p className="text-center text-xs text-muted-foreground">
              + {publicationsTotal - previewLimit} autre{publicationsTotal - previewLimit > 1 ? "s" : ""} sur{" "}
              <Link href="/publications" className="font-medium text-primary hover:underline">
                la page Publications
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
