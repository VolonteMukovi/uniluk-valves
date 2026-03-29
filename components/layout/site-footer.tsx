import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-semibold text-foreground">UNILUK</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Valve électronique pour la diffusion centralisée des informations académiques.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link href="/horaires" className="hover:text-primary">
            Horaires
          </Link>
          <Link href="/communications" className="hover:text-primary">
            Communications
          </Link>
          <Link href="/publications" className="hover:text-primary">
            Publications
          </Link>
          <Link href="/inscription" className="hover:text-primary">
            Inscription
          </Link>
          <Link href="/login" className="hover:text-primary">
            Connexion
          </Link>
        </div>
      </div>
      <div className="border-t border-border/40 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Université UNILUK
      </div>
    </footer>
  );
}
