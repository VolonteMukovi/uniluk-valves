"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  Megaphone,
  Search,
  Settings2,
  Tags,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "admin" | "secretaire" | "etudiant";

const items: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/profil", label: "Profil", icon: UserRound, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/recherche", label: "Recherche", icon: Search, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/horaires", label: "Horaires", icon: CalendarDays, roles: ["admin", "secretaire"] },
  { href: "/dashboard/communications", label: "Communications", icon: Megaphone, roles: ["admin", "secretaire"] },
  { href: "/dashboard/publications", label: "Publications", icon: BookOpen, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/utilisateurs", label: "Utilisateurs", icon: Users, roles: ["admin"] },
  { href: "/dashboard/structure", label: "Domaines & filières", icon: Settings2, roles: ["admin"] },
  { href: "/dashboard/categories", label: "Catégories", icon: Tags, roles: ["admin"] },
];

export function DashboardSidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const visible = items.filter((i) => i.roles.includes(role));

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border/60 bg-white lg:block">
      <div className="flex h-16 items-center gap-2 border-b border-border/60 px-6">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
          U
        </span>
        <div>
          <p className="text-sm font-semibold">UNILUK</p>
          <p className="text-xs capitalize text-muted-foreground">{role}</p>
        </div>
      </div>
      <nav className="space-y-1 p-3">
        {visible.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
