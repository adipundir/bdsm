"use client"

import { useState, useMemo, useEffect, useRef } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import Avatar from '@/components/Avatar'
import { BDSMContract, BDSM_ABI, BDSM_CONTRACT_ADDRESS } from '@/lib/contracts'
import { sendSponsoredTransaction, isGaslessAvailable } from '@/lib/smart-account'
import { isAddress, type Address, encodeFunctionData } from 'viem'
import { Users } from 'lucide-react'

interface CreateGroupModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface GroupMember {
  address: string
  contractName: string
  isValid: boolean
  isVerified: boolean
  isLoading?: boolean
}

export function CreateGroupModal({ open, onOpenChange }: CreateGroupModalProps) {
  const { authenticated, user } = usePrivy()
  const { wallets } = useWallets()
  
  const [groupName, setGroupName] = useState('')
  const [members, setMembers] = useState<GroupMember[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')
  const membersContainerRef = useRef<HTMLDivElement>(null)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Initialize members with current user when modal opens
  useEffect(() => {
    if (open && authenticated && user?.wallet?.address) {
      const currentUserAddress = user.wallet.address
      
      // Start with current user loading
      setMembers([
        { 
          address: currentUserAddress, 
          contractName: '', 
          isValid: true, 
          isVerified: false, 
          isLoading: true 
        },
        { 
          address: '', 
          contractName: '', 
          isValid: false, 
          isVerified: false, 
          isLoading: false 
        }
      ])

      // Fetch the user's name from contract
      BDSMContract.getUserName(currentUserAddress as Address)
        .then((contractName) => {
          setMembers(prevMembers => {
            const updatedMembers = [...prevMembers]
            updatedMembers[0] = {
              ...updatedMembers[0],
              contractName: contractName || 'You',
              isVerified: !!contractName,
              isLoading: false
            }
            return updatedMembers
          })
        })
        .catch((error) => {
          console.error('Error fetching user name:', error)
          setMembers(prevMembers => {
            const updatedMembers = [...prevMembers]
            updatedMembers[0] = {
              ...updatedMembers[0],
              contractName: 'You',
              isVerified: false,
              isLoading: false
            }
            return updatedMembers
          })
        })
    } else if (open) {
      // If not authenticated, start with empty member
      setMembers([
        { address: '', contractName: '', isValid: false, isVerified: false, isLoading: false }
      ])
    }
  }, [open, authenticated, user?.wallet?.address])

  const validateAddress = (address: string): boolean => {
    return address.trim() !== '' && isAddress(address as Address)
  }

  const updateMember = async (index: number, field: 'address', value: string) => {
    const updatedMembers = [...members]
    updatedMembers[index][field] = value
    
    if (field === 'address') {
      updatedMembers[index].isValid = validateAddress(value)
      
      // Reset loading and verification states
      updatedMembers[index].isLoading = false
      updatedMembers[index].contractName = ''
      updatedMembers[index].isVerified = false
      
      // If address is valid, check for name in contract
      if (updatedMembers[index].isValid) {
        updatedMembers[index].isLoading = true
        setMembers([...updatedMembers]) // Update UI to show loading
        
        try {
          console.log(`🔍 Checking name for address: ${value}`)
          const contractName = await BDSMContract.getUserName(value as Address)
          
          // Update the specific member after async operation
          const finalMembers = [...members]
          finalMembers[index].contractName = contractName || ''
          finalMembers[index].isVerified = !!contractName
          finalMembers[index].isLoading = false
          
          if (contractName) {
            console.log(`✅ Found verified name: ${contractName} for ${value}`)
          } else {
            console.log(`❌ No name found for ${value}`)
          }
          
          setMembers(finalMembers)
        } catch (error) {
          console.error(`❌ Error fetching name for ${value}:`, error)
          const errorMembers = [...members]
          errorMembers[index].contractName = ''
          errorMembers[index].isVerified = false
          errorMembers[index].isLoading = false
          setMembers(errorMembers)
        }
      } else {
        setMembers([...updatedMembers])
      }
    } else {
      setMembers(updatedMembers)
    }
  }

  const addMember = () => {
    const newIndex = members.length
    setMembers([...members, { address: '', contractName: '', isValid: false, isVerified: false, isLoading: false }])
    
    // Scroll to the new member and focus the input after a short delay
    setTimeout(() => {
      const newInput = inputRefs.current[newIndex]
      if (newInput) {
        newInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
        newInput.focus()
      }
    }, 100)
  }

  const removeMember = (index: number) => {
    // Don't allow removing the first member (current user) or if only one member left
    if (index === 0 || members.length <= 1) {
      return
    }
    setMembers(members.filter((_, i) => i !== index))
  }

  const getCurrentUserAddress = (): string => {
    return user?.wallet?.address || ''
  }

  const isFormValid = useMemo(() => {
    if (!groupName.trim()) {
      return false
    }
    
    if (members.length === 0) {
      return false
    }
    
    const validMembers = members.filter(m => m.isValid)
    if (validMembers.length === 0) {
      return false
    }
    
    // Check for duplicate addresses
    const addresses = validMembers.map(m => m.address.toLowerCase())
    const uniqueAddresses = new Set(addresses)
    if (addresses.length !== uniqueAddresses.size) {
      return false
    }
    
    return true
  }, [groupName, members])

  const getValidationError = (): string => {
    if (!groupName.trim()) {
      return 'Group name is required'
    }
    
    if (members.length === 0) {
      return 'At least one member is required'
    }
    
    const validMembers = members.filter(m => m.isValid)
    if (validMembers.length === 0) {
      return 'At least one valid member address is required'
    }
    
    // Check for duplicate addresses
    const addresses = validMembers.map(m => m.address.toLowerCase())
    const uniqueAddresses = new Set(addresses)
    if (addresses.length !== uniqueAddresses.size) {
      return 'Duplicate member addresses are not allowed'
    }
    
    return ''
  }

  const handleCreateGroup = async () => {
    if (!authenticated || !user?.wallet?.address) {
      setError('Please connect your wallet first')
      return
    }

    const validationError = getValidationError()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsCreating(true)
    setError('')

    try {
      // Prepare member data
      const validMembers = members.filter(m => m.isValid)
      
      // Extract addresses and names from valid members
      const memberAddresses: Address[] = validMembers.map(m => m.address as Address)
      const memberNames: string[] = validMembers.map(m => m.contractName || '')

      console.log('🚀 Creating group with gasless transaction...')
      console.log('📋 Group details:', {
        name: groupName,
        members: memberAddresses,
        names: memberNames
      })

      // Check if gasless transactions are available
      if (!isGaslessAvailable()) {
        throw new Error('Gasless transactions not configured')
      }

      // Check if wallets are available
      if (!wallets || wallets.length === 0) {
        throw new Error('No wallets available')
      }

      // Encode the function call
      const data = encodeFunctionData({
        abi: BDSM_ABI,
        functionName: 'createGroup',
        args: [groupName, memberAddresses, memberNames],
      })

      // Send gasless transaction using Privy + Pimlico
      const txHash = await sendSponsoredTransaction(wallets, {
        to: BDSM_CONTRACT_ADDRESS,
        data,
        value: BigInt(0)
      })

      console.log('✅ Gasless group creation submitted:', txHash)
      
      // Reset form and close modal
      reset()
      onOpenChange(false)
      setIsCreating(false)
      
    } catch (err) {
      console.error('❌ Failed to create group:', err)
      setError(err instanceof Error ? err.message : 'Failed to create group')
      setIsCreating(false)
    }
  }

  const reset = () => {
    setGroupName('')
    if (authenticated && user?.wallet?.address) {
      const currentUserAddress = user.wallet.address
      
      // Start with current user loading
      setMembers([
        { 
          address: currentUserAddress, 
          contractName: '', 
          isValid: true, 
          isVerified: false, 
          isLoading: true 
        },
        { 
          address: '', 
          contractName: '', 
          isValid: false, 
          isVerified: false, 
          isLoading: false 
        }
      ])

      // Fetch the user's name from contract
      BDSMContract.getUserName(currentUserAddress as Address)
        .then((contractName) => {
          setMembers(prevMembers => {
            const updatedMembers = [...prevMembers]
            updatedMembers[0] = {
              ...updatedMembers[0],
              contractName: contractName || 'You',
              isVerified: !!contractName,
              isLoading: false
            }
            return updatedMembers
          })
        })
        .catch((error) => {
          console.error('Error fetching user name:', error)
          setMembers(prevMembers => {
            const updatedMembers = [...prevMembers]
            updatedMembers[0] = {
              ...updatedMembers[0],
              contractName: 'You',
              isVerified: false,
              isLoading: false
            }
            return updatedMembers
          })
        })
    } else {
      setMembers([{ address: '', contractName: '', isValid: false, isVerified: false, isLoading: false }])
    }
    setError('')
    setIsCreating(false)
  }

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      onOpenChange(newOpen)
      if (!newOpen) reset()
    }}>
      <DialogContent className="sm:max-w-2xl bg-black border-white/20 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white flex items-center gap-3">
            <Users className="w-6 h-6 text-white" />
            Create New Group
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Group Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Group Name *
              </label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g., Goa Trip, Flat 302, Team Lunch..."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-white/40 transition-all"
                maxLength={50}
              />
            </div>
          </div>

          {/* Members */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                Group Members *
              </label>
              <span className="text-xs text-white/50">
                {members.filter(m => m.isValid).length} valid member{members.filter(m => m.isValid).length !== 1 ? 's' : ''}
              </span>
            </div>

            <div ref={membersContainerRef} className="space-y-3 max-h-60 overflow-y-auto">
              {members.map((member, index) => (
                <div key={`member-${index}-${member.address || index}`} className="flex items-start gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex-shrink-0 pt-1">
                    <Avatar 
                      name={member.contractName || member.address || `Member ${index + 1}`}
                      address={member.address || undefined}
                      size={48}
                    />
                  </div>
                  
                  <div className="flex-1">
                    <input
                      ref={(el) => { inputRefs.current[index] = el }}
                      type="text"
                      value={member.address}
                      onChange={(e) => updateMember(index, 'address', e.target.value)}
                      placeholder="0x... wallet address"
                      readOnly={index === 0}
                      className={`w-full px-3 py-2 bg-white/5 border rounded-lg text-white text-sm placeholder-white/50 focus:outline-none transition-all ${
                        index === 0
                          ? 'bg-green-500/10 border-green-500/30 cursor-not-allowed'
                          : member.address && member.isValid
                          ? 'border-green-500/50'
                          : member.address && !member.isValid
                          ? 'border-red-500/50'
                          : 'border-white/20 focus:border-white/40'
                      }`}
                    />
                    
                    {/* Show loading state while fetching name */}
                    {member.isLoading && (
                      <div className="flex items-center gap-2 mt-2 px-2 py-1 bg-blue-500/10 border border-blue-500/20 rounded text-blue-400 text-xs">
                        <div className="w-3 h-3 border border-blue-400 border-t-transparent rounded-full animate-spin" />
                        <span>Checking verification...</span>
                      </div>
                    )}
                    
                    {/* Show verified name if available */}
                    {member.isVerified && member.contractName && !member.isLoading && (
                      <div className="flex items-center gap-1.5 mt-2 text-green-400 text-sm">
                        <span>{member.contractName}</span>
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                    

                  </div>
                  
                  <div className="flex flex-col gap-2 pt-1">
                    {index > 0 && (
                      <button
                        onClick={() => removeMember(index)}
                        className="text-red-400 hover:text-red-300 transition-colors p-1"
                        title="Remove member"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addMember}
              className="w-full py-3 border-2 border-dashed border-white/20 rounded-xl text-white/60 hover:text-white hover:border-white/40 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Another Member
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">
              {error}
            </div>
          )}


        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-white/10">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 text-white border-white/20 hover:bg-white/10"
            disabled={isCreating}
          >
            Cancel
          </Button>
          
          <Button
            onClick={handleCreateGroup}
            disabled={!authenticated || isCreating || !isFormValid}
            className="flex-1 bg-white text-black hover:bg-white/90 font-medium"
          >
            {isCreating ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                Creating Group...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Create Group
              </div>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
