import Avatar from "@/components/Avatar";
import { formatUsd } from "@/lib/currency";

export default function WalletPage() {
  const txs = [
    { hash: "0x9f…12a", title: "Payment received", meta: `${formatUsd(58)} • Flat 302` },
    { hash: "0x1b…a3e", title: "Split created", meta: `Goa Trip • ${formatUsd(242.5)}` },
  ];

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Wallet</h1>

      <div className="rounded-2xl p-4 border border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-3">
          <Avatar name="vitalik.eth" src={undefined} emojiFallback="🧑" size={44} />
          <div>
            <div className="text-sm">Connected wallet</div>
            <div className="mt-0.5 text-lg font-semibold">0xBDSM…dApp</div>
            <div className="text-xs opacity-70">vitalik.eth</div>
          </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 text-xs rounded-full px-2 py-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">Gasless mode active</div>
      </div>

      <div className="flex gap-3">
        <button className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 px-4 py-3">Switch wallet</button>
        <button className="flex-1 rounded-xl bg-foreground text-background px-4 py-3">Copy address</button>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Transactions</div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
          {txs.map((t) => (
            <div key={t.hash} className="p-4 flex items-center gap-3">
              <Avatar name={t.title} emojiFallback={t.title.includes("Payment") ? "💸" : "🧾"} />
              <div>
                <div className="text-sm font-medium">{t.title}</div>
                <div className="text-xs opacity-70">{t.meta}</div>
                <div className="text-xs opacity-60">{t.hash}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


