"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

type Tab = {
  href: string;
  label: string;
  icon: React.ReactNode;
};

const tabs: Tab[] = [
  { href: "/home", label: "Home", icon: <span aria-hidden>🏠</span> },
  { href: "/groups", label: "Groups", icon: <span aria-hidden>👥</span> },
  { href: "/new", label: "New Split", icon: <span aria-hidden>➕</span> },
  { href: "/activity", label: "Activity", icon: <span aria-hidden>📜</span> },
  { href: "/wallet", label: "Wallet", icon: <span aria-hidden>👛</span> },
];

export default function BottomNav() {
  const pathname = usePathname();

  // Hide nav on landing (index) page
  if (pathname === "/") return <></>;

  return (
    <nav className="fixed bottom-0 inset-x-0 border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black/80 backdrop-blur supports-[backdrop-filter]:bg-white/70 dark:supports-[backdrop-filter]:bg-black/60 safe-bottom">
      <ul className="mx-auto max-w-screen-sm grid grid-cols-5 items-center">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");
          return (
            <li key={tab.href} className="text-center">
              <Link
                href={tab.href}
                className={[
                  "flex flex-col items-center justify-center gap-1 py-2 text-xs",
                  isActive
                    ? "text-foreground"
                    : "text-neutral-500 dark:text-neutral-400",
                ].join(" ")}
              >
                <span
                  className={[
                    "inline-flex h-9 w-9 items-center justify-center rounded-full border",
                    isActive
                      ? "bg-foreground text-background border-foreground"
                      : "border-neutral-200 dark:border-neutral-800",
                  ].join(" ")}
                >
                  {tab.icon}
                </span>
                <span className="leading-none">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}


