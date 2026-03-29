import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, GraduationCap, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HomePreviewSections } from "@/components/home/home-preview-sections";
import {
  getPublicHoraires,
  getPublicPublications,
} from "@/lib/data/public";

export const revalidate = 120;

const HERO_IMAGE =
  "https://pbs.twimg.com/media/GzSHYdUXkAAAyh8.jpg";

const HOME_PREVIEW_LIMIT = 6;

export default async function HomePage() {
  const [horairesData, communicationsData, publicationsData] = await Promise.all([
    getPublicHoraires({ page: 1, limit: HOME_PREVIEW_LIMIT }),
    getPublicPublications({ page: 1, type: "communication", limit: HOME_PREVIEW_LIMIT }),
    getPublicPublications({ page: 1, type: "scientifique", limit: HOME_PREVIEW_LIMIT }),
  ]);
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-50 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="animate-fade-in space-y-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <span className="h-4 w-1 rounded-full bg-primary" aria-hidden />
              À propos
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              L’information académique,{" "}
              <span className="text-primary">centralisée et claire</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Consultez les horaires de cours, les communications officielles et les
              publications scientifiques de l’Université UNILUK — accessible à tous,
              partout, sur mobile comme sur bureau.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="gap-2 shadow-md" asChild>
                <Link href="/horaires">
                  Voir les horaires
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/communications">Communications</Link>
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg animate-fade-in lg:max-w-none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl ring-1 ring-black/5">
              <Image
                src={HERO_IMAGE}
                alt="Université UNILUK"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
              <div
                className="absolute bottom-4 left-4 hidden size-24 rounded-full bg-primary/85 ring-4 ring-white/90 lg:block"
                aria-hidden
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-12 flex max-w-6xl flex-col gap-4 px-4 sm:mt-14 sm:px-6 md:mt-16 md:flex-row md:items-stretch lg:mt-20">
          <Card className="flex-1 border-0 shadow-md transition-transform hover:-translate-y-0.5">
            <CardContent className="flex items-start gap-4 p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                <CalendarDays className="size-6" />
              </span>
              <div>
                <h2 className="font-semibold text-foreground">Horaires</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Emplois du temps et documents PDF par filière, mis à jour par le
                  décanat.
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="flex-1 border-0 bg-primary text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5">
            <CardContent className="flex items-start gap-4 p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Megaphone className="size-6" />
              </span>
              <div>
                <h2 className="font-semibold">Communications</h2>
                <p className="mt-1 text-sm text-primary-foreground/90">
                  Annonces officielles et consignes importantes, sans compte requis.
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="flex-1 border-0 shadow-md transition-transform hover:-translate-y-0.5">
            <CardContent className="flex items-start gap-4 p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                <GraduationCap className="size-6" />
              </span>
              <div>
                <h2 className="font-semibold text-foreground">Publications</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Travaux scientifiques et ressources documentaires de la communauté.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <HomePreviewSections
        horaires={horairesData.items}
        horairesTotal={horairesData.total}
        communications={communicationsData.items}
        communicationsTotal={communicationsData.total}
        publications={publicationsData.items}
        publicationsTotal={publicationsData.total}
        previewLimit={HOME_PREVIEW_LIMIT}
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-border/60 sm:p-10 lg:p-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Une valve pour toute l’université
          </h2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            Les étudiants consultent en lecture seule ; les secrétaires de décanat
            publient dans leurs domaines ; l’administration pilote les comptes et les
            rattachements. Une seule porte d’entrée, des rôles clairs, une expérience
            pensée mobile d’abord.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/publications">Parcourir les publications</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login">Accès enseignants &amp; staff</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
