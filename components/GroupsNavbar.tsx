"use client"

import Link from "next/link"
import { MobileNav } from "@/components/MobileNav"
import { WalletModal } from "@/components/WalletModal"

export function GroupsNavbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-black">
      <div className="w-full px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-white hover:text-white/80 transition-colors">
            BDSM
          </Link>
          
          {/* Navigation - visible on larger screens */}
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/groups" className="px-2 py-1.5 text-sm font-medium text-white hover:bg-white/10 rounded-lg transition-all duration-200">
              Groups
            </Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-2">
          <MobileNav />
          <WalletModal />
        </div>
      </div>
    </header>
  )
}
