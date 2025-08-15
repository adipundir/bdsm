"use client"

import { usePrivy } from "@privy-io/react-auth"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"

export function WalletConnect() {
  const { login, logout, ready, authenticated, user } = usePrivy()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (authenticated && user) {
      console.log('👛 User authenticated:', user)
      console.log('💳 Linked accounts:', user.linkedAccounts)
    }
  }, [authenticated, user])

  if (!mounted || !ready) {
    return (
      <Button
        disabled
        className="w-full bg-white/10 text-white/50 font-medium py-3 px-6 rounded-xl cursor-not-allowed"
      >
        <div className="flex items-center justify-center gap-2">
          <div className="w-4 h-4 border-2 border-white/20 border-t-white/50 rounded-full animate-spin"></div>
          Loading...
        </div>
      </Button>
    )
  }

  if (authenticated) {
    const walletAddress = user?.wallet?.address
    const userEmail = user?.email?.address
    const displayText = walletAddress 
      ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
      : userEmail 
      ? userEmail.slice(0, 8) + '...'
      : 'Connected'
    
    return (
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-green-400/20 bg-green-400/5 backdrop-blur-sm px-4 py-2 text-sm font-medium text-white">
          <span className="w-2 h-2 rounded-full bg-green-400"></span>
          {displayText}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="text-xs"
        >
          Disconnect
        </Button>
      </div>
    )
  }

  return (
    <Button
      onClick={login}
      className="w-full bg-white text-black hover:bg-white/90 font-medium py-3 px-6 rounded-xl transition-all duration-200"
    >
      Connect Wallet
    </Button>
  )
}
