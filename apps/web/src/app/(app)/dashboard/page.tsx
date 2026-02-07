import { createClient } from "@/lib/supabase/server";
import TodayClient from "./today-client";
import LogoutButton from "./logout-button";
import { getLastNDaysCounts } from "./streak-data";
import { calcStreaks } from "./streak-math";
import StreakCarousel from "./StreakCarousel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getCountsInRange,
  startOfWeekMonday,
  endOfWeekSunday,
  startOfMonth,
  endOfMonth,
} from "./range-data";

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
  const days90 = await getLastNDaysCounts(90);
  const stats = calcStreaks(days90);

  const wkStart = startOfWeekMonday(today);
  const wkEnd = endOfWeekSunday(today);
  const weekCounts = await getCountsInRange(wkStart, wkEnd);

  const mStart = startOfMonth(today);
  const mEnd = endOfMonth(today);
  const monthCounts = await getCountsInRange(mStart, mEnd);
  const monthLabel = mStart.toLocaleDateString("en-US", { year: "numeric", month: "long" });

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

      <Card>
        <CardHeader>
          <CardTitle>Consistency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Current streak</div>
              <div className="text-xl font-semibold">{stats.current}d</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Longest streak</div>
              <div className="text-xl font-semibold">{stats.longest}d</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Active days</div>
              <div className="text-xl font-semibold">{stats.activeDays}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Consistency</div>
              <div className="text-xl font-semibold">{stats.completionRate}%</div>
            </div>
          </div>

          <StreakCarousel
            initialWeekDays={weekCounts}
            initialMonthDays={monthCounts}
            initialMonthAnchor={mStart.toISOString().slice(0, 10)} // YYYY-MM-01
            initialMonthLabel={monthLabel}
          />

          <p className="text-xs text-muted-foreground">
            Counts represent number of tasks marked <span className="font-medium">completed</span> per day.
          </p>
        </CardContent>
      </Card>

      <TodayClient dayISO={iso} tasks={enriched as any[]} />
    </div>
  );
}
