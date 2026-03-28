"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  Megaphone,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "admin" | "secretaire" | "etudiant";

const items: { href: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }[] = [
  { href: "/dashboard", label: "Accueil", icon: LayoutDashboard, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/horaires", label: "Horaires", icon: CalendarDays, roles: ["admin", "secretaire"] },
  { href: "/dashboard/communications", label: "Com.", icon: Megaphone, roles: ["admin", "secretaire"] },
  { href: "/dashboard/publications", label: "Pub.", icon: BookOpen, roles: ["admin", "secretaire", "etudiant"] },
  { href: "/dashboard/profil", label: "Moi", icon: UserRound, roles: ["admin", "secretaire", "etudiant"] },
];

export function DashboardMobileNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const visible = items.filter((i) => i.roles.includes(role));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-white/95 backdrop-blur lg:hidden">
      <ul className="flex justify-around px-1 py-2">
        {visible.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="size-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
