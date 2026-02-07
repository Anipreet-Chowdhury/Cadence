"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TaskDialog from "./task-dialog";
import { deleteTaskAction } from "@/app/actions/tasks";

type Task = {
  id: string;
  title: string;
  category: string;
  days_of_week: number[];
  time_window_start: string | null;
  time_window_end: string | null;
};

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function RoutinesClient({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  useEffect(() => setTasks(initialTasks), [initialTasks]);

  async function onDelete(id: string) {
    const t = toast.loading("Deleting…");
    const res = await deleteTaskAction(id);
    toast.dismiss(t);
    if (!res.ok) return toast.error(res.message);
    toast.success("Deleted");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Routines</h1>
        <TaskDialog />
      </div>

      <div className="grid gap-3">
        {tasks.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No tasks yet. Add your first routine.
            </CardContent>
          </Card>
        ) : (
          tasks.map((task) => (
            <Card key={task.id}>
              <CardHeader className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-base">{task.title}</CardTitle>
                    <div className="text-xs text-muted-foreground mt-1">
                      {task.category} • {task.days_of_week.map((d) => DAY[d]).join(", ")}
                      {task.time_window_start && task.time_window_end
                        ? ` • ${task.time_window_start.slice(0, 5)}–${task.time_window_end.slice(0, 5)}`
                        : ""}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => onDelete(task.id)}>
                    Delete
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
