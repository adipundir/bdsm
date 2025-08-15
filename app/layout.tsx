import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { WalletModal } from "@/components/WalletModal";
import { Providers } from "@/components/Providers";
import { MobileNav } from "@/components/MobileNav";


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
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-white min-h-screen`}>
        <Providers>
          <div className="min-h-dvh">
          {/* Modern header with better design */}
          <header className="fixed top-0 inset-x-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/10">
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-8">
                <Link href="/" className="text-xl font-bold tracking-tight text-white hover:text-white/80 transition-colors">
                  BDSM
                </Link>
                
                {/* Navigation - visible on larger screens */}
                <nav className="hidden md:flex items-center gap-1">
                  <Link href="/home" className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200">
                    Home
                  </Link>
                  <Link href="/groups" className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200">
                    Groups
                  </Link>
                  <Link href="/new" className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200">
                    New Split
                  </Link>
                  <Link href="/activity" className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200">
                    Activity
                  </Link>
                </nav>
              </div>
              
              <div className="flex items-center gap-4">
                <MobileNav />
                <WalletModal />
              </div>
            </div>
          </header>
          <main className="w-full">
            {children}
          </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
