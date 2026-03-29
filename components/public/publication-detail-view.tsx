import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AuthorCredit } from "@/components/public/author-credit";
import type { PublicationListItem } from "@/lib/data/public";

type Props = {
  item: PublicationListItem;
  backHref: string;
  backLabel: string;
  variant: "communication" | "scientifique";
};

export function PublicationDetailView({ item, backHref, backLabel, variant }: Props) {
  const dateLabel = new Date(item.createdAt).toLocaleDateString("fr-FR", { dateStyle: "long" });

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href={backHref}
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden />
        {backLabel}
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {variant === "communication" ? (
            <>
              <Badge>Officiel</Badge>
              {item.filiere ? (
                <Badge variant="outline">{item.filiere.code}</Badge>
              ) : (
                <Badge variant="secondary">Général</Badge>
              )}
            </>
          ) : (
            <>
              <Badge variant="secondary">Scientifique</Badge>
              {item.categorie?.nom ? <Badge variant="outline">{item.categorie.nom}</Badge> : null}
              {item.filiere ? <Badge variant="outline">{item.filiere.code}</Badge> : null}
            </>
          )}
          <time className="text-sm text-muted-foreground" dateTime={item.createdAt}>
            {dateLabel}
          </time>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{item.titre}</h1>
        <AuthorCredit auteur={item.auteur} className="mt-2" />
      </header>

      {item.images.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {item.images.map((src, i) => (
            <li key={`${src}-${i}`} className="overflow-hidden rounded-2xl border border-border/60 bg-muted shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert">
        <p className="whitespace-pre-wrap text-base leading-relaxed text-muted-foreground">
          {item.description || "—"}
        </p>
      </div>
    </article>
  );
}
