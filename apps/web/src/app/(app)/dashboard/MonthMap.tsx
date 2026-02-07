"use client";

import type { DayCount } from "./range-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function mondayIndex(date: Date) {
  // Mon=0..Sun=6
  return (date.getDay() + 6) % 7;
}

function bucket(c: number) {
  if (c <= 0) return 0;
  if (c === 1) return 1;
  if (c === 2) return 2;
  if (c === 3) return 3;
  return 4;
}

const HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function MonthMap({ days, todayISO } : { days: DayCount[]; todayISO: string }) {
  // `days` is dense for current month only
  const first = parseISO(days[0].day);
  const offset = mondayIndex(first); // blanks before day 1

  const cells: { day?: string; count?: number }[] = [];
  for (let i = 0; i < offset; i++) cells.push({});
  for (const d of days) cells.push({ day: d.day, count: d.completed });

  const rows = Math.ceil(cells.length / 7);
  const grid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: 7 }, (_, c) => cells[r * 7 + c] ?? {})
  );

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-2">
        {/* headers */}
        <div className="grid grid-cols-7 gap-2">
          {HEADERS.map((h) => (
            <div key={h} className="text-xs text-muted-foreground text-center">
              {h}
            </div>
          ))}
        </div>

        {/* grid */}
        <div className="grid gap-2">
          {grid.map((row, ri) => (
            <div key={ri} className="grid grid-cols-7 gap-1">
              {row.map((cell, ci) => {
                if (!cell.day) {
                  return <div key={ci} className="h-8" />;
                }

                const lvl = bucket(cell.count ?? 0);

                function getColorClass(level: number) {
                  switch (level) {
                    case 0:
                      return "bg-muted border";
                    case 1:
                      return "bg-green-100 border-green-200";
                    case 2:
                      return "bg-green-200 border-green-300";
                    case 3:
                      return "bg-green-300 border-green-400";
                    case 4:
                    default:
                      return "bg-green-400 border-green-500";
                  }
                }

                const cls = getColorClass(lvl);
                const dayNum = Number(cell.day.split("-")[2]);
                const isToday = cell.day === todayISO;

                return (
                  <Tooltip key={ci}>
                    <TooltipTrigger asChild>
                      <div
                        className={`h-7 rounded-sm border border-border/60 ${cls} flex items-center justify-center text-xs cursor-default
                        ${isToday ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`}
                      >
                        {dayNum}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-sm">{cell.day}</p>
                      <p className="text-xs text-muted-foreground">
                        {cell.count ?? 0} completed
                      </p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}
