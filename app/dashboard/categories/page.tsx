import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { listCategoriesAdmin } from "@/lib/data/admin-reference";
import { CategoriesAdminPanel } from "@/components/dashboard/categories-admin-panel";

export default async function CategoriesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (!canManageUsers(session)) redirect("/dashboard");

  const categories = await listCategoriesAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Catégories</h1>
        <p className="text-muted-foreground">
          Classer les publications scientifiques (ex. recherche, conférence).
        </p>
      </div>

      <CategoriesAdminPanel categories={categories} />
    </div>
  );
}
