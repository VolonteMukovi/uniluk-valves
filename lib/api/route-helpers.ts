import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function requireAuth(): Promise<
  { session: Session; response: null } | { session: null; response: NextResponse }
> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { session: null, response: NextResponse.json({ error: "Non autorisé" }, { status: 401 }) };
  }
  return { session, response: null };
}

export function requireAdmin(session: Session): NextResponse | null {
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Accès administrateur requis" }, { status: 403 });
  }
  return null;
}
