"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { formatUsd } from "@/lib/currency";

type Step = 1 | 2 | 3 | 4 | 5;

export default function NewSplitPage() {
  const [step, setStep] = useState<Step>(1);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [group, setGroup] = useState("");
  const [people, setPeople] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<Record<string, number>>({});
  const [txHash, setTxHash] = useState<string | null>(null);

  const canNext = () => {
    if (step === 1) return title && amount;
    if (step === 2) return group || people.length > 0;
    return true;
  };

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">New Split</h1>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="h-1 bg-neutral-200 dark:bg-neutral-800">
          <div className="h-1 bg-foreground transition-all" style={{ width: `${(step - 1) * 25}%` }} />
        </div>

        <div className="p-4 space-y-4">
          {step === 1 && (
            <div className="space-y-3">
              <div>
                <label className="text-sm">Title</label>
                <input className="mt-1 w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2" placeholder="Dinner at Thalassa" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">Amount</label>
                <input type="number" className="mt-1 w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2" placeholder="2400" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">Description</label>
                <textarea className="mt-1 w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2" placeholder="Food + drinks" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div>
                <label className="text-sm">Select group</label>
                <select className="mt-1 w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2" value={group} onChange={(e) => setGroup(e.target.value)}>
                  <option value="">—</option>
                  <option>Goa Trip</option>
                  <option>Flat 302</option>
                  <option>Team Lunch</option>
                </select>
              </div>
              <div>
                <label className="text-sm">Or add people (ENS / wallet)</label>
                <input className="mt-1 w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2" placeholder="vitalik.eth, 0xabc…" onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const val = (e.target as HTMLInputElement).value.trim();
                    if (val) {
                      setPeople((prev) => Array.from(new Set([...prev, val])));
                      (e.target as HTMLInputElement).value = "";
                    }
                  }
                }} />
                {people.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {people.map((p) => (
                      <span key={p} className="text-xs rounded-full px-2 py-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">{p}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="text-sm">Split equally</div>
              <div className="rounded-xl border border-neutral-300 dark:border-neutral-700 divide-y divide-neutral-300/60 dark:divide-neutral-700/60 overflow-hidden">
                {["You", ...people].map((p) => (
                  <div key={p} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar name={p} size={56} />
                      <div className="text-sm">{p}</div>
                    </div>
                    <div className="text-sm font-medium">{formatUsd(Number(amount || 0) / Math.max(1, people.length + 1))}</div>
                  </div>
                ))}
              </div>
              <div className="text-xs opacity-70">Fast, fair, and changeable later from group details.</div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <div className="text-sm opacity-70">Preview</div>
              <div className="rounded-xl border border-neutral-300 dark:border-neutral-700 p-3">
                <div className="text-sm font-medium">{title || "Untitled"}</div>
                <div className="text-xs opacity-70">{formatUsd(Number(amount || 0))} • {group || `${people.length + 1} people`}</div>
              </div>
              <div className="text-xs rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 p-3">No gas fees – powered by BDSM</div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <div className="text-center text-3xl">✅</div>
              <div className="text-center text-lg font-semibold">Split Created</div>
              <div className="text-center text-xs opacity-70">Onchain transaction confirmed on Mantle</div>
              <div className="text-center text-xs">Tx hash: {txHash ?? "0xabc…123"}</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        {step > 1 && step < 5 && (
          <button className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 px-4 py-3" onClick={() => setStep((s) => (Math.max(1, (s - 1)) as Step))}>Back</button>
        )}
        {step < 4 && (
          <button disabled={!canNext()} className="flex-1 rounded-xl bg-foreground text-background px-4 py-3 disabled:opacity-50" onClick={() => setStep((s) => (Math.min(4, (s + 1)) as Step))}>Next</button>
        )}
        {step === 4 && (
          <button className="flex-1 rounded-xl bg-foreground text-background px-4 py-3" onClick={() => { setTxHash("0x9f…12a"); setStep(5); }}>Confirm</button>
        )}
        {step === 5 && (
          <button className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 px-4 py-3" onClick={() => { setStep(1); setTitle(""); setAmount(""); setDescription(""); setGroup(""); setPeople([]); setCustomSplits({}); setTxHash(null); }}>Create another</button>
        )}
      </div>
    </div>
  );
}


