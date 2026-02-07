import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const start = url.searchParams.get("start"); // YYYY-MM-DD
  const end = url.searchParams.get("end");     // YYYY-MM-DD
  const category = url.searchParams.get("category"); // optional

  if (!start || !end) {
    return NextResponse.json({ error: "Missing start/end" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user;
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // If category is provided, join tasks and filter by tasks.category
  const base = supabase
    .from("task_logs")
    .select("day, task_id" + (category ? ", tasks!inner(category)" : ""))
    .eq("user_id", user.id)
    .eq("status", "completed")
    .gte("day", start)
    .lte("day", end);

  const query = category && category !== "All"
    ? base.eq("tasks.category", category)
    : base;

  const { data: rows, error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Count per day
  const map = new Map<string, number>();
  for (const r of rows ?? []) {
    // @ts-ignore
    map.set(r.day, (map.get(r.day) ?? 0) + 1);
  }

  // Build dense days
  const out: { day: string; completed: number }[] = [];
  const cur = new Date(start + "T00:00:00");
  const endD = new Date(end + "T00:00:00");
  while (cur <= endD) {
    const key = cur.toISOString().slice(0, 10);
    out.push({ day: key, completed: map.get(key) ?? 0 });
    cur.setDate(cur.getDate() + 1);
  }

  return NextResponse.json({ days: out });
}
