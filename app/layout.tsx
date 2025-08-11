import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BDSM – Gasless Group Splits",
  description: "BDSM (Blockchain Debt Settlement Mechanism) – a gasless, social group expense tracker on Mantle.",
  metadataBase: new URL("https://gasless-bdsm.vercel.app"),
  openGraph: {
    title: "BDSM – Gasless Group Splits",
    description:
      "A dApp for group expenses and settlements. No gas fees – powered by BDSM on Mantle.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-white`}>
        <div className="min-h-dvh">
          {/* Mobile header */}
          <header className="sm:hidden fixed top-0 inset-x-0 z-30 bg-black/90 backdrop-blur px-3 py-2 flex items-center gap-2">
            <Link href="/" className="font-semibold tracking-tight">BDSM</Link>
          </header>
          {/* Desktop/Tablet header */}
          <header className="hidden sm:flex fixed top-0 inset-x-0 z-30 bg-black/90 backdrop-blur">
            <div className="w-full max-w-7xl mx-auto px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <Link href="/" className="font-semibold tracking-tight text-lg">BDSM</Link>
                <nav className="ml-4 hidden md:flex items-center gap-4 text-sm opacity-90">
                  <Link href="/home" className="hover:opacity-100">Home</Link>
                  <Link href="/groups" className="hover:opacity-100">Groups</Link>
                  <Link href="/new" className="hover:opacity-100">New Split</Link>
                  <Link href="/activity" className="hover:opacity-100">Activity</Link>
                  <Link href="/wallet" className="hover:opacity-100">Wallet</Link>
                </nav>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-xs opacity-80">No gas fees – powered by BDSM</div>
                <Link href="/home" className="hidden sm:inline-flex items-center rounded-full bg-white text-black text-sm px-4 py-2">Enter App</Link>
              </div>
            </div>
          </header>
          <main className="w-full">
            {children}
          </main>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
