"use client"

import { useState, useEffect, useMemo } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useUserName } from '@/hooks/useUserName'
import { usePrivy } from '@privy-io/react-auth'

interface AddExpenseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groupName?: string
  groupId?: string
  members?: Array<{ walletAddress: string; name: string; isActive: boolean }>
  onExpenseAdded?: () => void | Promise<void>
}

export function AddExpenseModal({ open, onOpenChange, groupName, groupId, members, onExpenseAdded }: AddExpenseModalProps) {
  const { userName, userEmoji } = useUserName()
  const { user } = usePrivy()
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')

  // Use actual group members or fallback to demo data
  const groupMembers = useMemo(() => {
    console.log('🔍 AddExpenseModal received members:', { members, length: members?.length })
    
    if (members && members.length > 0) {
      console.log('💫 Converting members to group members:', members)
      const converted = members
        .filter(member => member.isActive && member.walletAddress)
        .map((member, index) => {
          // Check if this is the current user
          const isCurrentUser = member.walletAddress === user?.wallet?.address
          
          return {
            id: `member-${member.walletAddress}-${index}`,
            wallet: member.walletAddress,
            name: isCurrentUser 
              ? (userName || 'You') 
              : (member.name || `Member ${index + 1}`),
            emoji: isCurrentUser 
              ? (userEmoji || '😎') 
              : '👤',
            selected: true
          }
        })
      console.log('✅ Converted group members:', converted)
      return converted
    }
    
    return [
      { id: 'demo-1', wallet: 'demo-1', name: userName || 'You', emoji: userEmoji || '😎', selected: true },
      { id: 'demo-2', wallet: 'demo-2', name: 'Rahul', emoji: '🏖️', selected: true },
      { id: 'demo-3', wallet: 'demo-3', name: 'Priya', emoji: '🌺', selected: true },
      { id: 'demo-4', wallet: 'demo-4', name: 'Arjun', emoji: '🏄‍♂️', selected: true },
    ]
  }, [members, userName, userEmoji, user?.wallet?.address])

  const [selectedMembers, setSelectedMembers] = useState<Record<string, boolean>>({})

  // Initialize selectedMembers when groupMembers changes
  useEffect(() => {
    const initialSelection = groupMembers.reduce((acc, member) => ({
      ...acc,
      [member.id]: member.selected
    }), {} as Record<string, boolean>)
    setSelectedMembers(initialSelection)
  }, [groupMembers])

  const selectedCount = Object.values(selectedMembers).filter(Boolean).length
  const splitAmount = selectedCount > 0 ? parseFloat(amount) / selectedCount : 0

  const handleSubmit = async () => {
    if (!description.trim() || !amount || parseFloat(amount) <= 0) {
      setError('Please fill in all fields with valid values')
      return
    }

    if (selectedCount === 0) {
      setError('Please select at least one person to split with')
      return
    }

    setIsCreating(true)
    setError('')

    try {
      if (!groupId || !user?.wallet?.address) {
        throw new Error('Missing group or user information')
      }

      // Get selected member wallet addresses
      const selectedWallets = Object.entries(selectedMembers)
        .filter(([_, selected]) => selected)
        .map(([id]) => groupMembers.find(m => m.id === id)?.wallet)
        .filter((wallet): wallet is string => Boolean(wallet))

      console.log('Creating expense:', {
        description,
        amount: parseFloat(amount),
        participants: selectedWallets,
        groupId
      })

      // Create expense message in database using server action
      const { createMessage } = await import('@/lib/actions')
      const result = await createMessage({
        groupId,
        senderAddress: user.wallet.address,
        senderName: userName || 'You',
        type: 'expense',
        content: description.trim(),
        amount: parseFloat(amount),
        participants: selectedWallets,
      })

      if (!result.success) {
        throw new Error(result.error || 'Failed to create expense')
      }

      const data = { message: result.message }
      console.log('✅ Expense created successfully:', data.message)

      // Reset form and close modal
      setDescription('')
      setAmount('')
      setSelectedMembers(groupMembers.reduce((acc, member) => ({ ...acc, [member.id]: member.selected }), {}))
      onOpenChange(false)
      
      if (onExpenseAdded) {
        await onExpenseAdded()
      }
      
    } catch (err) {
      console.error('❌ Failed to create expense:', err)
      setError(err instanceof Error ? err.message : 'Failed to create expense. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  const toggleMember = (memberId: string) => {
    setSelectedMembers(prev => ({
      ...prev,
      [memberId]: !prev[memberId]
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-black border-white/20 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Split Expense{groupName ? ` in ${groupName}` : ''}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Expense Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                What did you pay for?
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Hotel booking, Dinner, Uber ride"
                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                How much did you pay?
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60">$</span>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => {
                    const value = e.target.value
                    // Only allow numbers and one decimal point
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setAmount(value)
                    }
                  }}
                  placeholder="0"
                  className="w-full bg-white/5 border border-white/20 rounded-lg pl-8 pr-3 py-2 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
                />
              </div>
            </div>
          </div>

          {/* Split Between */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-3">
              Split between ({selectedCount} people)
            </label>
            <div className="space-y-2">
              {groupMembers.map((member) => (
                <div
                  key={member.id}
                  onClick={() => toggleMember(member.id)}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedMembers[member.id]
                      ? 'bg-white/10 border border-white/30'
                      : 'bg-white/5 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <span className="text-lg">{member.emoji}</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-white">{member.name}</div>
                    <div className="text-xs text-white/50 font-mono">
                      {member.wallet.length > 20 
                        ? `${member.wallet.slice(0, 6)}...${member.wallet.slice(-4)}`
                        : member.wallet
                      }
                    </div>
                    {selectedMembers[member.id] && splitAmount > 0 && (
                      <div className="text-xs text-white/60 mt-1">${splitAmount.toFixed(2)}</div>
                    )}
                  </div>
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                    selectedMembers[member.id]
                      ? 'bg-white/20 border-white/40'
                      : 'border-white/30'
                  }`}>
                    {selectedMembers[member.id] && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          {selectedCount > 0 && parseFloat(amount) > 0 && (
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <div className="text-sm text-white/80 mb-2">Split Summary</div>
              <div className="text-lg font-semibold text-white">
                ${splitAmount.toFixed(2)} per person
              </div>
              <div className="text-xs text-white/60">
                ${amount} ÷ {selectedCount} people
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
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
              disabled={isCreating || !description.trim() || !amount || selectedCount === 0}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white"
            >
              {isCreating ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Creating...
                </div>
              ) : (
                'Split Expense'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}