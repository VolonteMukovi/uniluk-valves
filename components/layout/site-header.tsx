import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/layout/user-nav";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/horaires", label: "Horaires" },
  { href: "/communications", label: "Communications" },
  { href: "/publications", label: "Publications" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex rounded-xl p-2 text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Menu"
          >
            <Menu className="size-5" />
          </button>
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">
              U
            </span>
            <span className="hidden sm:inline">UNILUK</span>
          </Link>
        </div>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <UserNav />
        </div>
      </div>
      <nav className="flex flex-wrap justify-center gap-1 border-t border-border/40 px-2 py-2 lg:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
