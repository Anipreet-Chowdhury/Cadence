"use client";

import type { DayCount } from "./range-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

function bucket(c: number) {
  if (c <= 0) return 0;
  if (c === 1) return 1;
  if (c === 2) return 2;
  if (c === 3) return 3;
  return 4;
}

const LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeekMap({ days, todayISO }: { days: DayCount[]; todayISO: string }) {
  // expects 7 days in order Monday->Sunday
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((d, i) => {
        const lvl = bucket(d.completed);
        const isToday = d.day === todayISO;
        const cls =
          lvl === 0
            ? "bg-muted"
            : lvl === 1
            ? "bg-emerald-200 dark:bg-emerald-900"
            : lvl === 2
            ? "bg-emerald-300 dark:bg-emerald-800"
            : lvl === 3
            ? "bg-emerald-400 dark:bg-emerald-700"
            : "bg-emerald-500 dark:bg-emerald-600";

        return (
          <TooltipProvider key={i}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={`h-10 rounded-md border ${cls}  ${isToday ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`} />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">{d.day}</p>
                <p className="text-xs text-muted-foreground">{d.completed} completed</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      })}
    </div>
  );
}
