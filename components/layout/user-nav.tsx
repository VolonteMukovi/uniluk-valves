"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UserNav() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-10 w-24 animate-pulse rounded-full bg-muted" aria-hidden />
    );
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/dashboard"
          className="hidden max-w-[140px] truncate text-sm font-medium text-foreground sm:block"
        >
          {session.user.name}
        </Link>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard">Espace pro</Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          Déconnexion
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
        <Link href="/inscription">S’inscrire</Link>
      </Button>
      <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
        <Link href="/login">Connexion</Link>
      </Button>
      <Button size="sm" className="gap-1.5 rounded-full shadow-md" asChild>
        <Link href="/login">
          <LogIn className="size-4" />
          Connexion
        </Link>
      </Button>
    </div>
  );
}
