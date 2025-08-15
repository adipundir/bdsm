"use client"

import { useState, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import Avatar from '@/components/Avatar'
import { useGaslessTransaction } from '@/hooks/useGaslessTransaction'
import { BDSMContract } from '@/lib/contracts'
import { parseEther, type Address } from 'viem'
import { DollarSign, Users } from 'lucide-react'

interface AddExpenseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groupId: string
  members: Array<{
    wallet: string
    name: string
    isActive: boolean
  }>
  onExpenseAdded?: () => void
}

export function AddExpenseModal({ 
  open, 
  onOpenChange, 
  groupId, 
  members, 
  onExpenseAdded 
}: AddExpenseModalProps) {
  const { authenticated, user } = usePrivy()
  const { sendGaslessTransaction, isLoading: isGaslessLoading } = useGaslessTransaction()
  
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')

  // Auto-select all members when modal opens
  useEffect(() => {
    if (open && members.length > 0) {
      setSelectedParticipants(members.map(m => m.wallet))
    }
  }, [open, members])

  const handleParticipantToggle = (walletAddress: string) => {
    setSelectedParticipants(prev => 
      prev.includes(walletAddress) 
        ? prev.filter(addr => addr !== walletAddress)
        : [...prev, walletAddress]
    )
  }

  const isFormValid = () => {
    return description.trim() && 
           amount && 
           Number(amount) > 0 && 
           selectedParticipants.length > 0
  }

  const handleSubmit = async () => {
    if (!authenticated || !user?.wallet?.address || !isFormValid()) {
      return
    }

    setIsCreating(true)
    setError('')

    try {
      console.log('🚀 Adding expense with gasless transaction...')
      console.log('📋 Expense details:', {
        groupId,
        amount,
        description,
        participants: selectedParticipants
      })

      // Convert amount to wei (MNT has 18 decimals)
      const amountWei = parseEther(amount)

      // This will be a gasless transaction
      const txHash = await sendGaslessTransaction({
        to: '0x0000000000000000000000000000000000000000' as Address, // Contract address will be set
        data: '0x', // Contract call data will be encoded here
        value: BigInt(0)
      })

      console.log('✅ Expense added successfully!', txHash)
      
      // Reset form
      setDescription('')
      setAmount('')
      setSelectedParticipants(members.map(m => m.wallet))
      onOpenChange(false)
      
      // Refresh parent component
      if (onExpenseAdded) {
        onExpenseAdded()
      }
      
    } catch (err) {
      console.error('❌ Failed to add expense:', err)
      setError(err instanceof Error ? err.message : 'Failed to add expense')
    } finally {
      setIsCreating(false)
    }
  }

  const reset = () => {
    setDescription('')
    setAmount('')
    setSelectedParticipants(members.map(m => m.wallet))
    setError('')
    setIsCreating(false)
  }

  const splitAmount = selectedParticipants.length > 0 ? Number(amount) / selectedParticipants.length : 0

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      onOpenChange(newOpen)
      if (!newOpen) reset()
    }}>
      <DialogContent className="sm:max-w-md bg-black border-white/20 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white flex items-center gap-3">
            <DollarSign className="w-6 h-6 text-white" />
            Add Expense
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Expense Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Description *
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Dinner at restaurant, Uber ride..."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-white/40 transition-all"
                maxLength={100}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Amount (USD) *
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-white/40 transition-all"
              />
            </div>
          </div>

          {/* Participants */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                Who was involved? *
              </label>
              <span className="text-xs text-white/50">
                ${splitAmount.toFixed(2)} per person
              </span>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {members.map((member) => (
                <div 
                  key={member.wallet}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedParticipants.includes(member.wallet)
                      ? 'bg-blue-500/20 border-blue-500/40'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                  onClick={() => handleParticipantToggle(member.wallet)}
                >
                  <Avatar 
                    name={member.name}
                    address={member.wallet}
                    size={40}
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{member.name}</div>
                    <div className="text-xs text-white/60">
                      {member.wallet.slice(0, 6)}...{member.wallet.slice(-4)}
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 transition-all ${
                    selectedParticipants.includes(member.wallet)
                      ? 'bg-blue-500 border-blue-500'
                      : 'border-white/40'
                  }`}>
                    {selectedParticipants.includes(member.wallet) && (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={() => onOpenChange(false)}
              variant="outline"
              className="flex-1 text-white border-white/20 hover:bg-white/10"
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid() || isCreating || isGaslessLoading}
              className="flex-1 bg-white text-black hover:bg-white/90"
            >
              {isCreating ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border border-black/40 border-t-transparent rounded-full animate-spin" />
                  Adding...
                </div>
              ) : (
                'Add Expense'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
