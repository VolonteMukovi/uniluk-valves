"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/horaires", label: "Horaires" },
  { href: "/communications", label: "Communications" },
  { href: "/publications", label: "Publications" },
] as const;

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean, compact: boolean) {
  return cn(
    "font-medium transition-colors",
    compact ? "rounded-full px-3 py-1.5 text-xs" : "rounded-full px-4 py-2 text-sm",
    active
      ? "bg-primary/12 text-primary shadow-sm ring-1 ring-primary/25"
      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
  );
}

export function PublicNavDesktop() {
  const pathname = usePathname() ?? "";
  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
      {links.map((l) => {
        const active = isNavActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={navLinkClass(active, false)}
            aria-current={active ? "page" : undefined}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PublicNavMobile() {
  const pathname = usePathname() ?? "";
  return (
    <nav
      className="flex flex-wrap justify-center gap-1 border-t border-border/40 px-2 py-2 lg:hidden"
      aria-label="Navigation principale"
    >
      {links.map((l) => {
        const active = isNavActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={navLinkClass(active, true)}
            aria-current={active ? "page" : undefined}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
