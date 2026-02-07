import { createClient } from "@/lib/supabase/server";
import TodayClient from "./today-client";
import LogoutButton from "./logout-button";

function dayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user!;

  const today = new Date();
  const dow = today.getDay(); // 0..6
  const iso = dayISO();

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .contains("days_of_week", [dow]);

  const { data: logs } = await supabase
    .from("task_logs")
    .select("task_id,status")
    .eq("user_id", user.id)
    .eq("day", iso);

  const statusByTask = new Map((logs ?? []).map((l) => [l.task_id, l.status]));
  const enriched = (tasks ?? []).map((t) => ({
    ...t,
    status: (statusByTask.get(t.id) as any) ?? "pending",
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Today</h1>
        <LogoutButton />
      </div>

      <TodayClient dayISO={iso} tasks={enriched as any[]} />
    </div>
  );
}
