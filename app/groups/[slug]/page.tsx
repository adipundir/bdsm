import Link from "next/link";
import Avatar from "@/components/Avatar";
import { formatUsd } from "@/lib/currency";

type Props = { params: Promise<{ slug: string }> };

export default async function GroupDetailPage({ params }: Props) {
  const { slug } = await params;
  const name = decodeURIComponent(slug);
  const members = [
    { id: "you", name: "You", share: 421.2 },
    { id: "rohit", name: "Rohit", share: 210.6 },
    { id: "neha", name: "Neha", share: 105.3 },
    { id: "arun", name: "Arun", share: 105.3 },
  ];
  const total = members.reduce((s, m) => s + m.share, 0);

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
        <span className="text-xs rounded-full px-2 py-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">Active vote</span>
      </div>

      <div className="rounded-2xl p-4 border border-neutral-200 dark:border-neutral-800">
        <div className="text-sm opacity-70">Unsettled balance</div>
        <div className="mt-1 text-2xl font-semibold">{formatUsd(total)}</div>
        <div className="mt-3 flex gap-3">
          <button className="flex-1 rounded-xl bg-foreground text-background px-4 py-3">Pay now</button>
          <Link href="/sabotage" className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 px-4 py-3 text-center">Sabotage</Link>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Members</div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
          {members.map((m) => (
            <div key={m.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={m.name} />
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-xs opacity-70">ENS/wallet</div>
                </div>
              </div>
              <div className="text-sm font-semibold">{formatUsd(m.share)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Recent activity</div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
          {["Split created • Dinner", "Rohit paid Neha ₹500", "Vote started: Sabotage"].map((a, i) => (
            <div key={i} className="p-4 text-sm">{a}</div>
          ))}
        </div>
      </div>
    </div>
  );
}


