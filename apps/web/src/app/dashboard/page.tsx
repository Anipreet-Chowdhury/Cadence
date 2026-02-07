import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) redirect("/login");

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <LogoutButton />
      </div>

      <div className="rounded-lg border p-4">
        <p className="text-sm text-muted-foreground">Logged in as</p>
        <p className="font-medium">{data.user.email}</p>
      </div>

      <div className="rounded-lg border p-4 text-sm text-muted-foreground">
        Next: Today’s routine cards + streak map + Strava connect.
      </div>
    </div>
  );
}
