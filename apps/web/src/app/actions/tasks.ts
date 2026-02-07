"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function parseDays(csv: string) {
  const days = csv
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 6);

  return Array.from(new Set(days)).sort((a, b) => a - b);
}

export async function createTaskAction(_: any, formData: FormData) {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user;
  if (!user) return { ok: false, message: "Not authenticated" };

  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "Routine").trim();
  const days = parseDays(String(formData.get("days") || ""));
  const timeStart = String(formData.get("time_start") || "").trim();
  const timeEnd = String(formData.get("time_end") || "").trim();

  if (!title) return { ok: false, message: "Title is required" };
  if (days.length === 0) return { ok: false, message: "Pick at least one day" };

  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    title,
    category,
    days_of_week: days,
    time_window_start: timeStart || null,
    time_window_end: timeEnd || null,
  });

  if (error) return { ok: false, message: error.message };

  revalidatePath("/routines");
  revalidatePath("/dashboard");
  return { ok: true, message: "Task created" };
}

export async function deleteTaskAction(taskId: string) {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  if (!userRes.user) return { ok: false, message: "Not authenticated" };

  const { error } = await supabase.from("tasks").delete().eq("id", taskId);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/routines");
  revalidatePath("/dashboard");
  return { ok: true, message: "Task deleted" };
}

export async function setTaskStatusAction(
  taskId: string,
  dayISO: string,
  status: "pending" | "completed" | "skipped"
) {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  const user = userRes.user;
  if (!user) return { ok: false, message: "Not authenticated" };

  const { error } = await supabase
    .from("task_logs")
    .upsert(
      {
        user_id: user.id,
        task_id: taskId,
        day: dayISO,
        status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "task_id,day" }
    );

  if (error) return { ok: false, message: error.message };

  revalidatePath("/dashboard");
  return { ok: true, message: "Updated" };
}
