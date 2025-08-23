"use client"

import { useState, useEffect } from "react"
import { usePrivy, useWallets } from "@privy-io/react-auth"
import { useSmartWallets } from '@privy-io/react-auth/smart-wallets'
import { useAccount, useBalance } from "wagmi"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { WalletConnect } from "@/components/WalletConnect"
import { toast } from "sonner"

import { useUserName } from "@/hooks/useUserName"
import { NamePrompt } from "@/components/NamePrompt"

export function WalletModal() {
  const { ready, authenticated, user, logout } = usePrivy()
  const { wallets } = useWallets()
  const { client: smartWalletClient } = useSmartWallets()
  const { address, chain } = useAccount()
  
  // Detect wallets - same logic as main app
  const smartAccount = wallets.find(wallet => wallet.connectorType === 'smart_wallet')
  const embeddedWallet = wallets.find(wallet => wallet.walletClientType === 'privy')
  const primaryWallet = smartAccount || embeddedWallet || wallets[0]
  const actualTxAddress = smartWalletClient?.account?.address || primaryWallet?.address
  const { data: balance, isLoading: balanceLoading, error: balanceError, refetch: refetchBalance } = useBalance({ 
    address,
    token: undefined, // Don't fetch token price data
    query: {
      refetchInterval: 5000, // Refetch every 5 seconds
      enabled: !!address, // Only fetch when address is available
      retry: false, // Don't retry on failure to avoid repeated errors
      staleTime: 30000, // Consider data fresh for 30 seconds
      onError: (error: any) => {
        // Only log if it's not the expected token price error
        if (!error.message?.includes('Unable to fetch token price')) {
          console.warn('⚠️ Balance fetch error:', {
            error: error.message,
            chainId: chain?.id,
            chainName: chain?.name,
            address,
            errorDetails: error
          })
        }
      }
    }
  })
  const { userName, userEmoji, saveName, saveProfile } = useUserName()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [showNameEdit, setShowNameEdit] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Refresh balance when modal opens - with proper guards to prevent hydration issues
  useEffect(() => {
    if (mounted && open && authenticated && address && refetchBalance) {
      // Use setTimeout to ensure this runs after hydration
      const timeoutId = setTimeout(() => {
        console.log('🔄 Refreshing balance for address:', address)
        console.log('🔍 Chain info:', { chainId: chain?.id, chainName: chain?.name })
        refetchBalance().catch(error => {
          console.warn('⚠️ Balance fetch failed (this might be the token price error):', error)
        })
      }, 100)
      
      return () => clearTimeout(timeoutId)
    }
  }, [mounted, open, authenticated, address, refetchBalance, chain?.id])

  const copyAddress = async () => {
    const addressToCopy = address || user?.wallet?.address
    if (addressToCopy) {
      try {
        await navigator.clipboard.writeText(addressToCopy)
        setIsCopied(true)
        toast.success("Address copied to clipboard!", {
          description: `${addressToCopy.slice(0, 10)}...${addressToCopy.slice(-10)}`,
          duration: 2000
        })
        
        // Reset the copied state after 2 seconds
        setTimeout(() => {
          setIsCopied(false)
        }, 2000)
      } catch (error) {
        toast.error("Failed to copy address")
      }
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
          {/* User Profile */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              {userEmoji ? (
                <span className="text-3xl">{userEmoji}</span>
              ) : (
                <svg className="w-8 h-8 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <div className="text-lg font-semibold">
                  {userName || 'Anonymous User'}
                </div>
                <button
                  onClick={() => setShowNameEdit(true)}
                  className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white/80 rounded transition-colors"
                  title="Edit profile"
                >
                  Edit
                </button>
              </div>
              <div className="font-mono text-sm text-white/70">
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
            <div className="flex items-center justify-between mb-1">
              <div className="text-sm opacity-70">Balance</div>
              <button
                onClick={() => {
                  if (refetchBalance) {
                    console.log('🔄 Manual balance refresh requested')
                    refetchBalance().catch(error => {
                      console.warn('⚠️ Manual balance refresh failed:', error)
                    })
                    toast.success("Balance refreshed!", { duration: 1000 })
                  }
                }}
                className="text-xs px-2 py-1 bg-white/10 hover:bg-white/20 rounded transition-colors"
                title="Refresh balance"
              >
                🔄
              </button>
            </div>
            <div className="text-2xl font-bold">
              {balanceLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border border-white/40 border-t-transparent rounded-full animate-spin"></div>
                  Loading...
                </div>
              ) : balanceError ? (
                <div className="text-red-400 text-sm">
                  Balance fetch failed
                  {process.env.NODE_ENV === 'development' && (
                    <div className="text-xs text-red-300 mt-1">
                      {balanceError.message || 'Unknown error'}
                    </div>
                  )}
                </div>
              ) : balance ? (
                `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}`
              ) : (
                "0.0000 MNT"
              )}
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
              className={`flex-1 text-white border-white/20 hover:bg-white/10 transition-all duration-200 ${
                isCopied ? 'bg-green-500/20 border-green-500/40 text-green-400' : ''
              }`}
            >
              {isCopied ? (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </div>
              ) : (
                "Copy Address"
              )}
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
      
      {/* Profile Edit Modal */}
      {showNameEdit && (
        <NamePrompt 
          isEditing={true}
          isExternalLoading={isSavingProfile}
          onSaveName={(name) => {
            if (ready) {
              saveName(name)
              setShowNameEdit(false)
            }
          }}
          onSaveProfile={async (name, emoji) => {
            if (ready) {
              setIsSavingProfile(true)
              try {
                await saveProfile(name, emoji)
                setShowNameEdit(false)
              } catch (error) {
                console.error('Failed to save profile:', error)
              } finally {
                setIsSavingProfile(false)
              }
            }
          }}
        />
      )}
    </Dialog>
  )
}
