"use client"

import { useState } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { useGaslessTransaction } from '@/hooks/useGaslessTransaction'
import { Button } from '@/components/ui/button'
import { parseEther } from 'viem'

export function GaslessTransactionTest() {
  const { authenticated } = usePrivy()
  const { 
    sendGaslessETHTransfer, 
    isLoading, 
    error, 
    isGaslessAvailable 
  } = useGaslessTransaction()
  const [result, setResult] = useState<string>('')

  const handleTestGaslessTransaction = async () => {
    try {
      setResult('')
      
      // Send a small amount of MNT to a test address (gasless!)
      const testRecipient = '0x0000000000000000000000000000000000000001' // Burn address for testing
      const amount = parseEther('0.001') // 0.001 MNT
      
      console.log('🧪 Testing gasless transaction...')
      
      const txHash = await sendGaslessETHTransfer(testRecipient, amount)
      
      setResult(`✅ Gasless transaction successful!\nTx Hash: ${txHash}`)
      
    } catch (err) {
      console.error('Test failed:', err)
      setResult(`❌ Test failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  if (!authenticated) {
    return (
      <div className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
            🔒
          </div>
          <div>
            <h3 className="font-semibold text-white">Gasless Transactions</h3>
            <p className="text-sm text-white/60">Connect your wallet to test</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isGaslessAvailable) {
    return (
      <div className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
            ⚠️
          </div>
          <div>
            <h3 className="font-semibold text-white">Gasless Not Available</h3>
            <p className="text-sm text-white/60">Missing Pimlico configuration</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
          ⛽
        </div>
        <div>
          <h3 className="font-semibold text-white">Gasless Transaction Test</h3>
          <p className="text-sm text-white/60">Test zero-gas transactions on Mantle</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="text-white/60 text-xs mb-1">Sends</div>
            <div className="text-white font-medium">0.001 MNT</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="text-white/60 text-xs mb-1">Gas Cost</div>
            <div className="text-green-400 font-medium">Free ✨</div>
          </div>
        </div>

        <Button
          onClick={handleTestGaslessTransaction}
          disabled={isLoading}
          className="w-full bg-white text-black hover:bg-white/90 font-medium"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
              Sending Transaction...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Test Gasless Transaction
            </div>
          )}
        </Button>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded-lg text-sm whitespace-pre-wrap">
            {result}
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-lg p-3">
          <div className="text-xs text-white/60 mb-2">Powered by</div>
          <div className="flex items-center gap-4 text-xs text-white/80">
            <span>ERC-4337</span>
            <span>•</span>
            <span>Privy</span>
            <span>•</span>
            <span>Pimlico</span>
            <span>•</span>
            <span>Mantle</span>
          </div>
        </div>
      </div>
    </div>
  )
}
