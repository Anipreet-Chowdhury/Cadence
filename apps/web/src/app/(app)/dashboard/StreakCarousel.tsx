"use client";

import { useEffect, useMemo, useState } from "react";
import WeekMap from "./WeekMap";
import MonthMap from "./MonthMap";
import Legend from "./legend";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type DayCount = { day: string; completed: number };

const CATEGORIES = ["All", "Gym", "Leetcode", "Project Work", "Exam Prep", "Routine", "Other"] as const;

function toISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

function startOfMonthISO(anchorISO: string) {
  const d = new Date(anchorISO + "T00:00:00");
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}
function addMonths(d: Date, delta: number) {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}
function monthLabel(d: Date) {
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}

async function fetchDays(start: string, end: string, category: string) {
  const qs = new URLSearchParams({ start, end });
  if (category && category !== "All") qs.set("category", category);
  const res = await fetch(`/api/streak?${qs.toString()}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error || "Failed to fetch streak data");
  return json.days as DayCount[];
}

export default function StreakCarousel({
  initialWeekDays,
  initialMonthDays,
  initialMonthAnchor,
  initialMonthLabel,
}: {
  initialWeekDays: DayCount[];
  initialMonthDays: DayCount[];
  initialMonthAnchor: string; // YYYY-MM-01
  initialMonthLabel: string;
}) {
  const [view, setView] = useState<"week" | "month">("week");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const [weekDays, setWeekDays] = useState(initialWeekDays);
  const [monthDays, setMonthDays] = useState(initialMonthDays);

  // Month paging state
  const [monthStart, setMonthStart] = useState(() => startOfMonthISO(initialMonthAnchor));
  const [monthTitle, setMonthTitle] = useState(initialMonthLabel);

  const [loading, setLoading] = useState(false);

  const monthEnd = useMemo(() => endOfMonth(monthStart), [monthStart]);

  const todayIS0 = new Date().toISOString().slice(0,10);
  const weekTotal = weekDays.reduce((a,d) => a + d.completed, 0);
  const monthTotal = monthDays.reduce((a,d) => a + d.completed,0);

  const currentMonthStart = new Date()
  currentMonthStart.setDate(1);
  currentMonthStart.setHours(0,0,0,0);

  const isFutureMonth = monthStart >= currentMonthStart;

  // Refetch month when monthStart or category changes
  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      try {
        const days = await fetchDays(toISO(monthStart), toISO(monthEnd), category);
        if (!cancelled) {
          setMonthDays(days);
          setMonthTitle(monthLabel(monthStart));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [monthStart, monthEnd, category]);

  // Optional: also refetch week when category changes (so both views match the filter)
  useEffect(() => {
    let cancelled = false;
    async function run() {
      // Compute current week Mon..Sun in client
      const now = new Date();
      const day = now.getDay(); // Sun=0
      const diff = (day + 6) % 7; // Mon=0
      const mon = new Date(now);
      mon.setDate(now.getDate() - diff);
      mon.setHours(0, 0, 0, 0);
      const sun = new Date(mon);
      sun.setDate(mon.getDate() + 6);

      setLoading(true);
      try {
        const days = await fetchDays(toISO(mon), toISO(sun), category);
        if (!cancelled) setWeekDays(days);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [category]);

  function prevMonth() {
    setMonthStart((d) => addMonths(d, -1));
    setView("month");
  }
  function nextMonth() {
    setMonthStart((d) => addMonths(d, 1));
    setView("month");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
            {view === "week"
            ? `This week • ${weekTotal} completed`
            : `${monthTitle} • ${monthTotal} completed`}
        </div>

        <div className="flex items-center gap-1">
          {/* Month paging only really matters in Month view, but it's fine always */}
          <Button variant="outline" size="sm" onClick={prevMonth} disabled= {loading}>
            Prev month
          </Button>
          <Button variant="outline" size="sm" onClick={nextMonth} disabled= {loading || isFutureMonth}>
            Next month
          </Button>
        </div>
      </div>

      {/* Category filter (we’ll style later; functional now) */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Category:</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-md border px-2 py-1 ${
                category === c ? "bg-foreground text-background" : "bg-background"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <Tabs value={view} onValueChange={(v) => setView(v as any)}>
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
        </TabsList>

        <TabsContent value="week" className="mt-4">
          <WeekMap days={weekDays} todayISO= {todayIS0} />
        </TabsContent>

        <TabsContent value="month" className="mt-4">
          <MonthMap days={monthDays} todayISO = {todayIS0} />
        </TabsContent>
      </Tabs>
      <Legend />
    </div>
  );
}
