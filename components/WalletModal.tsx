"use client"

import { useState, useEffect } from "react"
import { usePrivy } from "@privy-io/react-auth"
import { useAccount, useBalance } from "wagmi"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { WalletConnect } from "@/components/WalletConnect"
import Avatar from "@/components/Avatar"
import { BDSMContract } from "@/lib/contracts"
import { Address } from "viem"

export function WalletModal() {
  const { ready, authenticated, user, logout } = usePrivy()
  const { address, chain } = useAccount()
  const { data: balance, isLoading: balanceLoading } = useBalance({ address })
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [userName, setUserName] = useState<string>('')

  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch user name from contract
  useEffect(() => {
    const fetchUserName = async () => {
      const walletAddress = address || user?.wallet?.address
      if (walletAddress) {
        try {
          const contractName = await BDSMContract.getUserName(walletAddress as Address)
          setUserName(contractName || '')
        } catch (error) {
          console.error('Failed to fetch user name:', error)
          setUserName('')
        }
      }
    }

    if (authenticated && (address || user?.wallet?.address)) {
      fetchUserName()
    }
  }, [authenticated, address, user?.wallet?.address])

  const copyAddress = () => {
    const addressToCopy = address || user?.wallet?.address
    if (addressToCopy) {
      navigator.clipboard.writeText(addressToCopy)
    }
  }

  // Prevent hydration mismatch by showing a loading state until mounted
  if (!mounted || !ready) {
    return (
      <button className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 backdrop-blur-sm px-4 py-2 text-sm font-medium text-white">
        <span className="w-2 h-2 rounded-full bg-gray-400"></span>
        Loading...
      </button>
    )
  }

  if (!authenticated) {
    return <WalletConnect />
  }

  const walletAddress = address || user?.wallet?.address
  const userEmail = user?.email?.address

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="inline-flex items-center gap-2 rounded-full border border-green-400/20 bg-green-400/5 backdrop-blur-sm px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-white/10 hover:border-green-400/30">
          <span className="w-2 h-2 rounded-full bg-green-400"></span>
          {walletAddress 
            ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
            : userEmail 
            ? userEmail.slice(0, 8) + '...'
            : 'Connected'
          }
        </button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md bg-black border-white/20 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Wallet Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Wallet Info */}
          <div className="flex items-center gap-4">
            <Avatar name={walletAddress || userEmail || 'User'} address={walletAddress} size={64} />
            <div className="flex-1">
              <div className="text-sm opacity-70">
                {walletAddress ? (userName ? `Smart ${userName}` : 'Smart Wallet') : 'Privy Account'}
              </div>
              <div className="font-mono text-sm">
                {walletAddress 
                  ? `${walletAddress.slice(0, 10)}...${walletAddress.slice(-10)}`
                  : userEmail || 'Connected'
                }
              </div>
              <div className="text-xs opacity-60 mt-1">
                {chain?.name} (Chain ID: {chain?.id})
              </div>
            </div>
          </div>

          {/* Balance */}
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-sm opacity-70 mb-1">Balance</div>
            <div className="text-2xl font-bold">
              {balanceLoading ? "Loading..." : 
               balance ? `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}` : 
               "0.0000 MNT"}
            </div>
            {!balanceLoading && balance && parseFloat(balance.formatted) === 0 && (
              <div className="text-xs text-yellow-400 mt-2">
                💡 Get test MNT from{" "}
                <a 
                  href="https://faucet.testnet.mantle.xyz/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="underline hover:text-yellow-300"
                >
                  Mantle Faucet
                </a>
              </div>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              <span>Gasless mode active</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={copyAddress}
              variant="outline"
              className="flex-1 text-white border-white/20 hover:bg-white/10"
            >
              Copy Address
            </Button>
            <Button
              onClick={() => {
                logout()
                setOpen(false)
              }}
              variant="outline"
              className="flex-1 text-white border-white/20 hover:bg-white/10"
            >
              Disconnect
            </Button>
          </div>

          {/* Chain Info */}
          <div className="text-xs opacity-60 text-center">
            Connected to {chain?.name}
            <br />
            Smart account with sponsored transactions
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
