import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
};

function buildHref(
  basePath: string,
  page: number,
  extra?: Record<string, string | undefined>
) {
  const params = new URLSearchParams();
  if (extra) {
    Object.entries(extra).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
  }
  if (page > 1) params.set("page", String(page));
  const q = params.toString();
  return q ? `${basePath}?${q}` : basePath;
}

export function Pagination({ page, totalPages, basePath, searchParams }: Props) {
  if (totalPages <= 1) return null;

  const prev = page > 1 ? page - 1 : null;
  const next = page < totalPages ? page + 1 : null;

  return (
    <nav
      className="flex items-center justify-center gap-2 pt-6"
      aria-label="Pagination"
    >
      <Link
        href={prev ? buildHref(basePath, prev, searchParams) : "#"}
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium shadow-sm transition-colors",
          !prev && "pointer-events-none opacity-40"
        )}
        aria-disabled={!prev}
      >
        <ChevronLeft className="size-4" />
        Précédent
      </Link>
      <span className="px-2 text-sm text-muted-foreground">
        Page {page} / {totalPages}
      </span>
      <Link
        href={next ? buildHref(basePath, next, searchParams) : "#"}
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium shadow-sm transition-colors",
          !next && "pointer-events-none opacity-40"
        )}
        aria-disabled={!next}
      >
        Suivant
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
