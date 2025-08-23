"use client"

import Link from "next/link"
import { WalletModal } from "@/components/WalletModal"

export function Navbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-black border-b border-white/10">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold tracking-tight text-white hover:text-white/80 transition-colors">
            BDSM
          </Link>
        </div>
        
        <div className="flex items-center gap-4">
          <WalletModal />
        </div>
      </div>
    </header>
  )
}

