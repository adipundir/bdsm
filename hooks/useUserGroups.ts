"use client"

import { useState, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'

export interface UserGroup {
  id: string
  name: string
  memberCount: number
  totalExpenses: number
  userBalance: number
  isActive: boolean
}

export function useUserGroups() {
  const [groups, setGroups] = useState<UserGroup[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { user, authenticated, ready } = usePrivy()

  useEffect(() => {
    const loadUserGroups = async () => {
      setIsLoading(true)
      
      try {
        if (!ready || !authenticated || !user?.wallet?.address) {
          console.log('⏳ Waiting for authentication to load groups...')
          setGroups([])
          setIsLoading(false)
          return
        }

        const userAddress = user.wallet.address
        console.log('🔍 Loading groups from database for:', userAddress)
        
        // Get user's groups from database using server actions
        const { getUserGroups } = await import('@/lib/actions')
        const result = await getUserGroups(userAddress)
        
        if (!result.success) {
          console.log('💡 No groups found for user or error:', result.error)
          setGroups([])
          setIsLoading(false)
          return
        }

        // Transform database groups to match interface
        const transformedGroups: UserGroup[] = (result.groups || []).map(group => ({
          id: group.id,
          name: group.name,
          memberCount: 1, // Will be calculated properly later
          totalExpenses: 0, // Calculated from messages
          userBalance: 0, // Calculated from messages
          isActive: group.isActive
        }))
        
        console.log(`✅ Loaded ${transformedGroups.length} groups from database`)
        setGroups(transformedGroups)
        
      } catch (error) {
        console.error('❌ Error loading user groups:', error)
        setGroups([])
      }
      
      setIsLoading(false)
    }

    loadUserGroups()
  }, [ready, authenticated, user?.wallet?.address])

  return {
    groups,
    isLoading,
    hasGroups: groups.length > 0
  }
}
