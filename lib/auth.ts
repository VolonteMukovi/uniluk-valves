import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  /** Sur Vercel (HTTPS), forcer les cookies sécurisés même si NEXTAUTH_URL est mal défini. */
  useSecureCookies:
    process.env.VERCEL === "1" ||
    (typeof process.env.NEXTAUTH_URL === "string" &&
      process.env.NEXTAUTH_URL.startsWith("https://")),
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const conn = await connectDB();
        if (!conn) return null;
        const user = await User.findOne({ email: credentials.email }).lean();
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.password, user.password);
        if (!ok) return null;
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.nom,
          role: user.role,
          filiereId: user.filiereId?.toString() ?? null,
          domainesIds: (user.domainesIds ?? []).map((id) => id.toString()),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user && "role" in user) {
        token.id = user.id;
        token.role = user.role as "admin" | "secretaire" | "etudiant";
        token.filiereId = user.filiereId ?? null;
        token.domainesIds = user.domainesIds ?? [];
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "admin" | "secretaire" | "etudiant";
        session.user.filiereId = (token.filiereId as string | null) ?? null;
        session.user.domainesIds = (token.domainesIds as string[]) ?? [];
      }
      return session;
    },
  },
};
