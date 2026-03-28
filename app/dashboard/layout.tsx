import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Bell } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardSearchBar } from "@/components/dashboard/dashboard-search-bar";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/dashboard/sign-out-button";

function SearchFallback() {
  return <div className="h-10 max-w-xl flex-1 animate-pulse rounded-full bg-muted" />;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const role = session.user.role;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardSidebar role={role} />
      <div className="flex min-h-screen flex-1 flex-col pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border/60 bg-white/90 px-4 backdrop-blur sm:px-6">
          <Suspense fallback={<SearchFallback />}>
            <DashboardSearchBar />
          </Suspense>
          <Button variant="ghost" size="icon" className="rounded-full shrink-0" asChild>
            <Link href="/dashboard/notifications" aria-label="Notifications">
              <Bell className="size-5 text-muted-foreground" />
            </Link>
          </Button>
          <div className="hidden text-right text-sm sm:block">
            <p className="font-medium leading-tight">{session.user.name}</p>
            <p className="text-xs capitalize text-muted-foreground">{role}</p>
          </div>
          <Button variant="outline" size="sm" className="rounded-full shrink-0" asChild>
            <Link href="/">Site public</Link>
          </Button>
          <SignOutButton />
        </header>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
      <DashboardMobileNav role={role} />
    </div>
  );
}
