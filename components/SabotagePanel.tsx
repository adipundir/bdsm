"use client"

import { useState } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { Button } from '@/components/ui/button'
import { useGaslessTransaction } from '@/hooks/useGaslessTransaction'
import { BDSMContract } from '@/lib/contracts'
import { type Address } from 'viem'
import { Target, Vote, Clock, AlertTriangle } from 'lucide-react'

interface SabotagePanelProps {
  groupId: string
  isActive: boolean
  onClose: () => void
  onUpdate?: () => void
}

export function SabotagePanel({ 
  groupId, 
  isActive, 
  onClose, 
  onUpdate 
}: SabotagePanelProps) {
  const { authenticated, user } = usePrivy()
  const { sendGaslessTransaction, isLoading: isGaslessLoading } = useGaslessTransaction()
  
  const [isInitiating, setIsInitiating] = useState(false)
  const [isVoting, setIsVoting] = useState(false)
  const [isExecuting, setIsExecuting] = useState(false)
  const [error, setError] = useState('')

  const handleInitiateSabotage = async () => {
    if (!authenticated || !user?.wallet?.address) {
      return
    }

    setIsInitiating(true)
    setError('')

    try {
      console.log('🎯 Initiating sabotage for group:', groupId)

      // This will be a gasless transaction
      const txHash = await sendGaslessTransaction({
        to: '0x0000000000000000000000000000000000000000' as Address, // Contract address will be set
        data: '0x', // Contract call data will be encoded here
        value: BigInt(0)
      })

      console.log('✅ Sabotage initiated successfully!', txHash)
      
      if (onUpdate) {
        onUpdate()
      }
      
    } catch (err) {
      console.error('❌ Failed to initiate sabotage:', err)
      setError(err instanceof Error ? err.message : 'Failed to initiate sabotage')
    } finally {
      setIsInitiating(false)
    }
  }

  const handleVote = async () => {
    if (!authenticated || !user?.wallet?.address) {
      return
    }

    setIsVoting(true)
    setError('')

    try {
      console.log('🗳️ Voting for sabotage in group:', groupId)

      // This will be a gasless transaction
      const txHash = await sendGaslessTransaction({
        to: '0x0000000000000000000000000000000000000000' as Address, // Contract address will be set
        data: '0x', // Contract call data will be encoded here
        value: BigInt(0)
      })

      console.log('✅ Vote cast successfully!', txHash)
      
      if (onUpdate) {
        onUpdate()
      }
      
    } catch (err) {
      console.error('❌ Failed to vote:', err)
      setError(err instanceof Error ? err.message : 'Failed to vote')
    } finally {
      setIsVoting(false)
    }
  }

  const handleExecute = async () => {
    if (!authenticated || !user?.wallet?.address) {
      return
    }

    setIsExecuting(true)
    setError('')

    try {
      console.log('💥 Executing sabotage for group:', groupId)

      // This will be a gasless transaction
      const txHash = await sendGaslessTransaction({
        to: '0x0000000000000000000000000000000000000000' as Address, // Contract address will be set
        data: '0x', // Contract call data will be encoded here
        value: BigInt(0)
      })

      console.log('✅ Sabotage executed successfully!', txHash)
      
      if (onUpdate) {
        onUpdate()
      }
      
    } catch (err) {
      console.error('❌ Failed to execute sabotage:', err)
      setError(err instanceof Error ? err.message : 'Failed to execute sabotage')
    } finally {
      setIsExecuting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-black border border-red-500/40 rounded-xl p-6 max-w-md w-full">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-red-500/20 rounded-lg">
            <Target className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Sabotage Mode</h2>
            <p className="text-sm text-red-400">Nuclear option for expense disputes</p>
          </div>
        </div>

        {!isActive ? (
          // Initiate Sabotage
          <div className="space-y-4">
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5" />
                <div className="text-sm text-red-400">
                  <p className="font-medium mb-1">Warning: This is irreversible!</p>
                  <p>Sabotage will randomly select one member to pay all group expenses. Use only when normal settlement fails.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-white">How it works:</h3>
              <ul className="text-sm text-white/70 space-y-1">
                <li>• 24-hour voting period starts</li>
                <li>• 50% of members must vote to proceed</li>
                <li>• Random member selected to pay everything</li>
                <li>• All other balances cleared</li>
              </ul>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1 text-white border-white/20 hover:bg-white/10"
                disabled={isInitiating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleInitiateSabotage}
                disabled={isInitiating || isGaslessLoading}
                className="flex-1 bg-red-500 text-white hover:bg-red-600"
              >
                {isInitiating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border border-white/40 border-t-transparent rounded-full animate-spin" />
                    Initiating...
                  </div>
                ) : (
                  'Initiate Sabotage'
                )}
              </Button>
            </div>
          </div>
        ) : (
          // Active Sabotage
          <div className="space-y-4">
            <div className="bg-red-500/20 border border-red-500/40 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-red-400" />
                <span className="text-red-400 font-medium">Sabotage Vote Active</span>
              </div>
              <p className="text-sm text-white/70">
                Voting is now open. Members have 24 hours to cast their votes.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                Close
              </Button>
              <Button
                onClick={handleVote}
                disabled={isVoting || isGaslessLoading}
                className="flex-1 bg-red-500 text-white hover:bg-red-600"
              >
                {isVoting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border border-white/40 border-t-transparent rounded-full animate-spin" />
                    Voting...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Vote className="w-4 h-4" />
                    Vote for Sabotage
                  </div>
                )}
              </Button>
              <Button
                onClick={handleExecute}
                disabled={isExecuting || isGaslessLoading}
                className="flex-1 bg-orange-500 text-white hover:bg-orange-600"
              >
                {isExecuting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border border-white/40 border-t-transparent rounded-full animate-spin" />
                    Executing...
                  </div>
                ) : (
                  'Execute'
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
