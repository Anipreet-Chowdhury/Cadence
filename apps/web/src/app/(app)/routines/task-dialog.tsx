"use client";

import { useEffect, useMemo, useState, useActionState } from "react";
import { toast } from "sonner";
import { createTaskAction } from "@/app/actions/tasks";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const initialState = { ok: true, message: "" };
const DAYS = [
  { i: 0, label: "Sun" },
  { i: 1, label: "Mon" },
  { i: 2, label: "Tue" },
  { i: 3, label: "Wed" },
  { i: 4, label: "Thu" },
  { i: 5, label: "Fri" },
  { i: 6, label: "Sat" },
];

export default function TaskDialog() {
  const [state, formAction] = useActionState(createTaskAction, initialState);
  const [selected, setSelected] = useState<Set<number>>(() => new Set([1, 2, 3, 4, 5]));

  const csv = useMemo(() => Array.from(selected).sort((a, b) => a - b).join(","), [selected]);

  useEffect(() => {
    if (!state?.message) return;
    state.ok ? toast.success(state.message) : toast.error(state.message);
  }, [state]);

  function toggle(i: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Add task</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create routine task</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" placeholder="Gym, LeetCode, Meal prep…" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" name="category" defaultValue="Routine" />
          </div>

          <div className="space-y-2">
            <Label>Days</Label>
            <input type="hidden" name="days" value={csv} />
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => {
                const active = selected.has(d.i);
                return (
                  <button type="button" key={d.i} onClick={() => toggle(d.i)}>
                    <Badge variant={active ? "default" : "secondary"}>{d.label}</Badge>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">Pick at least one day.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="time_start">Start (optional)</Label>
              <Input id="time_start" name="time_start" type="time" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time_end">End (optional)</Label>
              <Input id="time_end" name="time_end" type="time" />
            </div>
          </div>

          <Button type="submit" className="w-full">
            Create
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
