"use client";

import type { DayCount } from "./streak-data";

function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function bucket(c: number) {
  if (c <= 0) return 0;
  if (c === 1) return 1;
  if (c === 2) return 2;
  if (c === 3) return 3;
  return 4;
}

export default function StreakMap({ days }: { days: DayCount[] }) {
  // Build weeks as columns, days as rows (Sun=0..Sat=6).
  // Add leading blanks in first week so the first date lands on correct weekday row.
  const firstDate = parseISODate(days[0].day);
  const leading = firstDate.getDay(); // Sun=0

  const cells: { day?: string; count?: number }[] = [];
  for (let i = 0; i < leading; i++) cells.push({});
  for (const d of days) cells.push({ day: d.day, count: d.completed });

  const cols = Math.ceil(cells.length / 7);
  const grid = Array.from({ length: cols }, (_, c) =>
    Array.from({ length: 7 }, (_, r) => cells[c * 7 + r] ?? {})
  );

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-2">
        {grid.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-2">
            {col.map((cell, ri) => {
              const lvl = bucket(cell.count ?? 0);
              const base =
                "h-3 w-3 rounded-sm border border-border/60 transition-transform hover:scale-110";
              const fill =
                lvl === 0
                  ? "bg-muted"
                  : lvl === 1
                  ? "bg-emerald-200 dark:bg-emerald-900"
                  : lvl === 2
                  ? "bg-emerald-300 dark:bg-emerald-800"
                  : lvl === 3
                  ? "bg-emerald-400 dark:bg-emerald-700"
                  : "bg-emerald-500 dark:bg-emerald-600";

              // Blank filler cells should not be visible
              const blank = !cell.day;

              return (
                <div
                  key={ri}
                  className={
                    blank ? "h-3 w-3" : `${base} ${fill}`
                  }
                  title={
                    cell.day ? `${cell.day} • ${cell.count ?? 0} completed` : ""
                  }
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
