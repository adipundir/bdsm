"use client";

import { useEffect, useState } from "react";
import Avatar from "@/components/Avatar";

export default function SabotagePage() {
  const [voted, setVoted] = useState<"approve" | "sabotage" | null>(null);
  const [progress, setProgress] = useState(2);
  const total = 4;
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (voted) {
      const id = setTimeout(() => {
        setProgress(4);
        setTimeout(() => setResult("0x9f…12a"), 600);
      }, 800);
      return () => clearTimeout(id);
    }
  }, [voted]);

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Sabotage</h1>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="p-4 space-y-3">
          <div className="text-sm">Vote</div>
          <div className="flex gap-3">
            <button onClick={() => setVoted("approve")} className={`flex-1 rounded-xl border px-4 py-3 ${voted === "approve" ? "bg-foreground text-background border-foreground" : "border-neutral-300 dark:border-neutral-700"}`}>Approve</button>
            <button onClick={() => setVoted("sabotage")} className={`flex-1 rounded-xl border px-4 py-3 ${voted === "sabotage" ? "bg-foreground text-background border-foreground" : "border-neutral-300 dark:border-neutral-700"}`}>Sabotage</button>
          </div>

          <div className="space-y-1">
            <div className="text-xs opacity-70">Voting progress</div>
            <div className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
              <div className="h-2 bg-foreground transition-all" style={{ width: `${(progress / total) * 100}%` }} />
            </div>
            <div className="text-xs opacity-70">{progress} of {total} voted to sabotage</div>
          </div>
        </div>
      </div>

      {result && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 text-center">
          <div className="text-4xl animate-pulse">🎯</div>
          <div className="mt-2 text-lg font-semibold">Random Payer Selected</div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Avatar name={result} emojiFallback="🧑" size={56} />
            <div className="text-sm">{result}</div>
          </div>
        </div>
      )}
    </div>
  );
}


