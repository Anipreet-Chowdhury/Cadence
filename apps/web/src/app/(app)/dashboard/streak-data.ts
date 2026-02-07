import { createClient } from "@/lib/supabase/server";

export type DayCount = { day: string; completed: number };

function iso(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function getLastNDaysCounts(n: number): Promise<DayCount[]> {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user!;
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - (n - 1));

  const startISO = iso(start);
  const endISO = iso(end);

  const { data: rows, error } = await supabase
    .from("task_logs")
    .select("day")
    .eq("user_id", user.id)
    .eq("status", "completed")
    .gte("day", startISO)
    .lte("day", endISO);

  if (error) throw new Error(error.message);

  const map = new Map<string, number>();
  for (const r of rows ?? []) {
    map.set(r.day, (map.get(r.day) ?? 0) + 1);
  }

  const out: DayCount[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = iso(d);
    out.push({ day: key, completed: map.get(key) ?? 0 });
  }
  return out;
}
