import Link from "next/link";
import Avatar from "@/components/Avatar";
import { AvatarCircles } from "@/components/ui/avatar-circles";
import { formatUsd } from "@/lib/currency";

export default function Home() {
  const netPosition = 128.75;
  const homeGroups = [
    {
      name: "Goa Trip",
      unsettled: 842.4,
      avatars: [
        "https://avatars.githubusercontent.com/u/16860528",
        "https://avatars.githubusercontent.com/u/20110627",
        "https://avatars.githubusercontent.com/u/106103625",
      ],
    },
    {
      name: "Flat 302",
      unsettled: 68.12,
      avatars: [
        "https://avatars.githubusercontent.com/u/59228569",
        "https://avatars.githubusercontent.com/u/106103625",
      ],
    },
    {
      name: "Team Lunch",
      unsettled: 0,
      avatars: [
        "https://avatars.githubusercontent.com/u/20110627",
        "https://avatars.githubusercontent.com/u/59228569",
        "https://avatars.githubusercontent.com/u/16860528",
      ],
    },
    {
      name: "Weekend Ride",
      unsettled: 23.5,
      avatars: [
        "https://avatars.githubusercontent.com/u/106103625",
        "https://avatars.githubusercontent.com/u/20110627",
      ],
    },
    {
      name: "Family",
      unsettled: 154.9,
      avatars: [
        "https://avatars.githubusercontent.com/u/16860528",
        "https://avatars.githubusercontent.com/u/59228569",
      ],
    },
  ];

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <section>
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Home</h1>
          <span className="text-xs rounded-full px-2 py-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">Gasless mode active</span>
        </div>
        <div className="mt-3 rounded-2xl p-5 bg-gradient-to-br from-neutral-100 to-white dark:from-neutral-950 dark:to-black border border-neutral-200 dark:border-neutral-800 shadow-sm">
          <div className="text-xs opacity-70">Net position</div>
          <div className="mt-1 text-3xl font-semibold tracking-tight">{formatUsd(netPosition)} to receive</div>
          <div className="mt-2 text-xs opacity-70">Across all groups</div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium">Top groups</h2>
          <Link href="/groups" className="text-xs opacity-70 underline underline-offset-2">See all</Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4">
          {homeGroups.map((g, idx) => (
            <div key={g.name} className="min-w-[240px] snap-center rounded-2xl p-4 bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 shadow-sm active:scale-[0.99]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  <div className="text-xs opacity-70">{g.unsettled === 0 ? "All settled" : "Unsettled"}</div>
                </div>
                <AvatarCircles
                  avatarUrls={g.avatars}
                  numPeople={Math.max(0, 6 - g.avatars.length)}
                />
              </div>
              <div className="mt-3 text-lg font-semibold">{g.unsettled === 0 ? formatUsd(0) : formatUsd(g.unsettled)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-medium">Recent activity</h2>
        <div className="rounded-2xl divide-y divide-neutral-200 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          {[
            { t: "You created a split", s: `${formatUsd(242.5)} • Dinner at Thalassa`, g: "Goa Trip" },
            { t: "Rohit paid you", s: `${formatUsd(58)} • Flat 302`, g: "Flat 302" },
            { t: "Sabotage passed", s: "Random payer: 0x9f…12a 🎯", g: "Goa Trip" },
          ].map((i, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between active:bg-neutral-50 dark:active:bg-neutral-900">
              <div className="flex items-center gap-3">
                <AvatarCircles
                  avatarUrls={[
                    "https://avatars.githubusercontent.com/u/16860528",
                    "https://avatars.githubusercontent.com/u/20110627",
                    "https://avatars.githubusercontent.com/u/106103625",
                  ]}
                  numPeople={3}
                />
                <div>
                  <div className="text-sm font-medium">{i.t} <span className="opacity-70">• {i.g}</span></div>
                  <div className="text-xs opacity-70">{i.s}</div>
                </div>
              </div>
              <div className="text-xs opacity-60">2h</div>
            </div>
          ))}
        </div>
      </section>

      <Link
        href="/new"
        className="fixed bottom-24 right-6 h-14 w-14 grid place-items-center rounded-full bg-foreground text-background shadow-lg active:scale-[0.98]"
        aria-label="Create New Split"
      >
        ＋
      </Link>
    </div>
  );
}


