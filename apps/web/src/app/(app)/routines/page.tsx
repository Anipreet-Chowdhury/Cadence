import { createClient } from "@/lib/supabase/server";
import RoutinesClient from "./routines-client";

export default async function RoutinesPage() {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user!;

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return <div className="text-sm text-red-600">{error.message}</div>;

  return <RoutinesClient initialTasks={tasks ?? []} />;
}
