"use client";

import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function DashboardSearchBar() {
  const sp = useSearchParams();
  const q = sp.get("q") ?? "";

  return (
    <form action="/dashboard/recherche" method="get" className="relative flex-1 max-w-xl">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        name="q"
        defaultValue={q}
        placeholder="Rechercher publications, horaires…"
        className="h-10 rounded-full border-border/80 pl-9"
      />
    </form>
  );
}
