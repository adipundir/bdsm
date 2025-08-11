import Link from "next/link";
import Avatar from "@/components/Avatar";
import { formatUsd } from "@/lib/currency";

export default function GroupsPage() {
  const groups = [
    { name: "Goa Trip", unsettled: 842.4, members: ["AD", "RK", "JS"], status: "Active vote" },
    { name: "Flat 302", unsettled: 68.12, members: ["You", "Rohit", "Neha"], status: "Pending payment" },
    { name: "Team Lunch", unsettled: 0, members: ["4 members"], status: "All settled" },
    { name: "Weekend Ride", unsettled: 23.5, members: ["3 members"], status: "Pending" },
    { name: "Family", unsettled: 154.9, members: ["4 members"], status: "Pending" },
  ];

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Groups</h1>
        <Link href="/new" className="text-sm underline underline-offset-2">New split</Link>
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
        {groups.map((g) => (
          <Link href={`/groups/${encodeURIComponent(g.name)}`} key={g.name} className="block p-4 active:bg-neutral-50 dark:active:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={g.name} emojiFallback="👥" />
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  <div className="text-xs opacity-70">{g.members.join(" • ")}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-semibold">{formatUsd(g.unsettled)}</div>
                <div className="text-xs opacity-70">{g.status}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}


