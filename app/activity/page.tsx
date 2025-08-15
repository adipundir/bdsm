"use client";

import { useState } from "react";
import { formatUsd } from "@/lib/currency";
import Avatar from "@/components/Avatar";

type Filter = "All" | "Splits" | "Votes" | "Payments" | "Sabotage";

export default function ActivityPage() {
  const [filter, setFilter] = useState<Filter>("All");
  const items = [
    { type: "Splits", title: "You created a split", meta: `Goa Trip • ${formatUsd(242.5)}` },
    { type: "Payments", title: "Rohit paid you", meta: `${formatUsd(58)} • Flat 302` },
    { type: "Votes", title: "You voted to sabotage", meta: "2 of 4 voted" },
    { type: "Sabotage", title: "Random payer selected 🎯", meta: "0x9f…12a" },
  ] as const;

  const filtered = filter === "All" ? items : items.filter((i) => i.type === filter);

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>

      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
        {["All", "Splits", "Votes", "Payments", "Sabotage"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as Filter)}
            className={[
              "px-3 py-1.5 rounded-full border text-sm",
              filter === f
                ? "bg-foreground text-background border-foreground"
                : "border-neutral-200 dark:border-neutral-800",
            ].join(" ")}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
        {filtered.map((i, idx) => (
          <div key={idx} className="p-4 flex items-center gap-3">
            <Avatar name={i.type} emojiFallback={i.type === "Payments" ? "💸" : i.type === "Splits" ? "🧾" : i.type === "Votes" ? "🗳️" : "💥"} size={56} />
            <div>
              <div className="text-sm font-medium">{i.title}</div>
              <div className="text-xs opacity-70">{i.meta}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


