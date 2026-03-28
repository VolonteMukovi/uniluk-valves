import { getServerSession } from "next-auth";
import Link from "next/link";
import { CalendarDays, Megaphone, BookOpen, Users } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { resolveDashboardScope } from "@/lib/permissions";
import { getDashboardStats } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const revalidate = 30;

export default async function DashboardHomePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const scope = await resolveDashboardScope(session);
  const stats = await getDashboardStats({
    role: session.user.role,
    allowedFiliereIds: scope,
  });

  const cards = [
    {
      title: "Horaires actifs",
      value: stats.horairesActifs,
      icon: CalendarDays,
      hint: "Dans votre périmètre",
      href: "/dashboard/horaires",
    },
    {
      title: "Communications",
      value: stats.communicationsActives,
      icon: Megaphone,
      hint: "Annonces officielles actives",
      href: "/dashboard/communications",
    },
    {
      title: "Publications scientifiques",
      value: stats.publicationsActives,
      icon: BookOpen,
      hint: "Travaux publiés",
      href: "/dashboard/publications",
    },
    ...(session.user.role === "admin"
      ? [
          {
            title: "Utilisateurs",
            value: stats.utilisateurs,
            icon: Users,
            hint: "Comptes enregistrés",
            href: "/dashboard/utilisateurs" as const,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Bonjour, {session.user.name?.split(" ")[0] ?? "membre"}
          </h1>
          <p className="text-muted-foreground">
            Vue d’ensemble de l’activité sur la plateforme UNILUK.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit capitalize">
          {session.user.role}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.title} className="overflow-hidden shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {c.title}
                </CardTitle>
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold tabular-nums">{c.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
                <Button variant="link" className="mt-2 h-auto p-0 text-primary" asChild>
                  <Link href={c.href}>Ouvrir</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle>Accès rapide — site public</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline" asChild>
            <Link href="/horaires">Horaires publics</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/communications">Communications</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/publications">Publications</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
