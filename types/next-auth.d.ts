import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: "admin" | "secretaire" | "etudiant";
    filiereId?: string | null;
    domainesIds?: string[];
  }

  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: "admin" | "secretaire" | "etudiant";
      filiereId?: string | null;
      domainesIds?: string[];
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "admin" | "secretaire" | "etudiant";
    filiereId?: string | null;
    domainesIds?: string[];
  }
}
