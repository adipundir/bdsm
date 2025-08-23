import { useState, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import type { Group } from '@/lib/db'

export interface OffchainGroup {
  id: string
  name: string
  memberCount: number
  totalExpenses: number // in USD
  userBalance: number // in USD
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export function useOffchainGroups() {
  const [groups, setGroups] = useState<OffchainGroup[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user, authenticated, ready } = usePrivy()

  const fetchGroups = async () => {
    if (!ready || !authenticated || !user?.wallet?.address) {
      setGroups([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const { getUserGroups } = await import('@/lib/actions')
      const result = await getUserGroups(user.wallet.address)
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch groups')
      }

      const data = { groups: result.groups }
      
      // Fetch member counts for each group
      const groupsWithMemberCounts = await Promise.all(
        (data.groups || []).map(async (group: Group) => {
          try {
            const { getGroupMembers } = await import('@/lib/actions')
            const membersResult = await getGroupMembers(group.id)
            const membersData = membersResult.success ? { members: membersResult.members } : { members: [] }
            const memberCount = membersData.members?.length || 1 // At least creator should be there
            
            return {
              id: group.id,
              name: group.name,
              memberCount,
              totalExpenses: 0, // Will be calculated from messages
              userBalance: 0, // Will be calculated from user's expenses
              isActive: group.isActive,
              createdAt: typeof group.createdAt === 'string' ? group.createdAt : group.createdAt.toISOString(),
              updatedAt: typeof group.updatedAt === 'string' ? group.updatedAt : group.updatedAt.toISOString(),
            }
          } catch (error) {
            console.error(`Failed to fetch members for group ${group.id}:`, error)
            return {
              id: group.id,
              name: group.name,
              memberCount: 1, // Fallback to 1 (at least the creator)
              totalExpenses: 0,
              userBalance: 0,
              isActive: group.isActive,
              createdAt: typeof group.createdAt === 'string' ? group.createdAt : group.createdAt.toISOString(),
              updatedAt: typeof group.updatedAt === 'string' ? group.updatedAt : group.updatedAt.toISOString(),
            }
          }
        })
      )

      setGroups(groupsWithMemberCounts)
      console.log(`✅ Loaded ${groupsWithMemberCounts.length} groups from database`)
    } catch (err) {
      console.error('❌ Failed to fetch groups from database:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch groups')
      setGroups([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [ready, authenticated, user?.wallet?.address])

  const createGroup = async (name: string, members: Array<{ address: string; name: string }> = []) => {
    if (!user?.wallet?.address) {
      throw new Error('User not authenticated')
    }

    try {
      const { createGroup: createGroupAction } = await import('@/lib/actions')
      const result = await createGroupAction({
        name,
        createdBy: user.wallet.address,
        members,
      })

      if (!result.success) {
        throw new Error(result.error || 'Failed to create group')
      }

      const data = { group: result.group }
      
      // Refresh groups list
      await fetchGroups()
      
      return data.group
    } catch (error) {
      console.error('❌ Failed to create group:', error)
      throw error
    }
  }

  const searchAllGroups = async (query: string): Promise<OffchainGroup[]> => {
    if (!query.trim()) return []

    try {
      const { searchAllGroups } = await import('@/lib/actions')
      const result = await searchAllGroups(query)
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to search groups')
      }

      const data = { groups: result.groups }
      
      // Fetch member counts for search results too
      const groupsWithMemberCounts = await Promise.all(
        (data.groups || []).map(async (group: Group) => {
          try {
            const { getGroupMembers } = await import('@/lib/actions')
            const membersResult = await getGroupMembers(group.id)
            const membersData = membersResult.success ? { members: membersResult.members } : { members: [] }
            const memberCount = membersData.members?.length || 1
            
            return {
              id: group.id,
              name: group.name,
              memberCount,
              totalExpenses: 0,
              userBalance: 0,
              isActive: group.isActive,
              createdAt: typeof group.createdAt === 'string' ? group.createdAt : group.createdAt.toISOString(),
              updatedAt: typeof group.updatedAt === 'string' ? group.updatedAt : group.updatedAt.toISOString(),
            }
          } catch (error) {
            return {
              id: group.id,
              name: group.name,
              memberCount: 1,
              totalExpenses: 0,
              userBalance: 0,
              isActive: group.isActive,
              createdAt: typeof group.createdAt === 'string' ? group.createdAt : group.createdAt.toISOString(),
              updatedAt: typeof group.updatedAt === 'string' ? group.updatedAt : group.updatedAt.toISOString(),
            }
          }
        })
      )
      
      return groupsWithMemberCounts
    } catch (error) {
      console.error('❌ Failed to search groups:', error)
      return []
    }
  }

  const hasGroups = groups.length > 0

  return { 
    groups, 
    isLoading, 
    error, 
    hasGroups, 
    createGroup, 
    searchAllGroups,
    refetch: fetchGroups 
  }
}
