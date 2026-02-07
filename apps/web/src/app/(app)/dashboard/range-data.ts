import { createClient } from "@/lib/supabase/server";

export type DayCount = { day: string; completed: number };

function iso(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function getCountsInRange(start: Date, end: Date): Promise<DayCount[]> {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user!;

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
  for (const r of rows ?? []) map.set(r.day, (map.get(r.day) ?? 0) + 1);

  // dense output inclusive
  const out: DayCount[] = [];
  const cur = new Date(start);
  while (cur <= end) {
    const key = iso(cur);
    out.push({ day: key, completed: map.get(key) ?? 0 });
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

export function startOfWeekMonday(d: Date) {
  const x = new Date(d);
  const day = x.getDay(); // Sun=0..Sat=6
  const diff = (day + 6) % 7; // Mon=0
  x.setDate(x.getDate() - diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function endOfWeekSunday(d: Date) {
  const start = startOfWeekMonday(d);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(0, 0, 0, 0);
  return end;
}

export function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}
