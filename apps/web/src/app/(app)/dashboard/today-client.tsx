"use client";

import { toast } from "sonner";
import { setTaskStatusAction } from "@/app/actions/tasks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Task = {
  id: string;
  title: string;
  category: string;
  status: "pending" | "completed" | "skipped";
};

export default function TodayClient({ dayISO, tasks }: { dayISO: string; tasks: Task[] }) {
  async function setStatus(taskId: string, status: Task["status"]) {
    const t = toast.loading("Updating…");
    const res = await setTaskStatusAction(taskId, dayISO, status);
    toast.dismiss(t);
    if (!res.ok) return toast.error(res.message);
    toast.success("Updated");
  }

  return (
    <div className="grid gap-3">
      {tasks.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            No tasks scheduled for today. Add some in <a className="underline" href="/routines">Routines</a>.
          </CardContent>
        </Card>
      ) : (
        tasks.map((task) => (
          <Card key={task.id}>
            <CardHeader className="py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base">{task.title}</CardTitle>
                  <div className="text-xs text-muted-foreground mt-1">{task.category}</div>
                </div>

                <Select value={task.status} onValueChange={(v: any) => setStatus(task.id, v)}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="skipped">Skipped</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
          </Card>
        ))
      )}
    </div>
  );
}
