import type { DayCount } from "./streak-data";

export function calcStreaks(days: DayCount[]) {
  const active = days.map((d) => d.completed > 0);

  let current = 0;
  for (let i = active.length - 1; i >= 0; i--) {
    if (active[i]) current++;
    else break;
  }

  let longest = 0;
  let run = 0;
  for (const a of active) {
    run = a ? run + 1 : 0;
    if (run > longest) longest = run;
  }

  const activeDays = active.filter(Boolean).length;
  const completionRate = days.length ? Math.round((activeDays / days.length) * 100) : 0;

  return { current, longest, activeDays, completionRate };
}
