import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-muted-foreground">
          Centre de notifications (prêt pour push / email / WebSocket).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="size-5 text-primary" />
            Aucune notification
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Vous serez averti ici des nouvelles communications, horaires publiés ou messages
          administratifs lorsque le canal temps réel sera branché.
        </CardContent>
      </Card>
    </div>
  );
}
