import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Providers } from "@/components/Providers";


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
            <main className="w-full">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
