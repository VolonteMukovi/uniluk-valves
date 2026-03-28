"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="rounded-full text-muted-foreground"
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Sortir
    </Button>
  );
}
