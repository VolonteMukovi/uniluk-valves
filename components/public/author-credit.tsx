"use client";

import { cn } from "@/lib/utils";
import type { PublicAuthorInfo } from "@/lib/publisher-display";

type Props = {
  auteur: PublicAuthorInfo | null;
  className?: string;
};

export function AuthorCredit({ auteur, className }: Props) {
  if (!auteur?.nom) return null;
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      Publié par <span className="font-medium text-foreground">{auteur.nom}</span>
      {auteur.roleLabel ? (
        <span className="text-muted-foreground"> · {auteur.roleLabel}</span>
      ) : null}
    </p>
  );
}
