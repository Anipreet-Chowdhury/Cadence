export default function Legend() {
    const boxes = [
      "bg-muted",
      "bg-emerald-200 dark:bg-emerald-900",
      "bg-emerald-300 dark:bg-emerald-800",
      "bg-emerald-400 dark:bg-emerald-700",
      "bg-emerald-500 dark:bg-emerald-600",
    ];
  
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex items-center gap-1">
          {boxes.map((b, i) => (
            <div key={i} className={`h-3 w-3 rounded-sm border ${b}`} />
          ))}
        </div>
        <span>More</span>
        <span className="ml-2">(completed tasks/day)</span>
      </div>
    );
  }
  