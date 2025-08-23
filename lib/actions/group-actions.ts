'use server'

import { GroupService, GroupMemberService, UserProfileService } from '@/lib/db/services'
import { revalidatePath } from 'next/cache'

export async function getUserGroups(walletAddress: string) {
  try {
    if (!walletAddress) {
      throw new Error('Wallet address is required')
    }

    // Get groups where user is a member (not just creator)
    const allGroups = await GroupService.getAllGroups()
    const userGroups = []
    
    for (const group of allGroups) {
      const isMember = await GroupMemberService.isMember(group.id, walletAddress)
      if (isMember) {
        userGroups.push(group)
      }
    }
    
    console.log(`Found ${userGroups.length} groups for user ${walletAddress}`)
    return { success: true, groups: userGroups }
  } catch (error) {
    console.error('Error fetching groups:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch groups' 
    }
  }
}

export async function searchAllGroups(searchTerm: string) {
  try {
    if (!searchTerm) {
      throw new Error('Search term is required')
    }

    const groups = await GroupService.getAllGroups()
    // Simple search implementation - filter by name
    const filteredGroups = groups.filter(group => 
      group.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    
    return { success: true, groups: filteredGroups }
  } catch (error) {
    console.error('Error searching groups:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to search groups' 
    }
  }
}

export async function createGroup(data: {
  name: string
  createdBy: string
  members?: Array<{ address: string; name?: string }>
  contractAddress?: string
}) {
  try {
    const { name, createdBy, members, contractAddress } = data

    if (!name || !createdBy) {
      throw new Error('Name and createdBy are required')
    }

    // Create the group
    const group = await GroupService.createGroup({
      name,
      createdBy,
      contractAddress,
    })

    // Add the creator as a member
    console.log(`Adding creator ${createdBy} as member of group ${group.id}`)
    const creatorProfile = await UserProfileService.getProfile(createdBy)
    const creatorMember = await GroupMemberService.addMember({
      groupId: group.id,
      walletAddress: createdBy,
      name: creatorProfile?.name || `${createdBy.slice(0, 6)}...${createdBy.slice(-4)}`,
    })
    console.log(`Creator member added:`, creatorMember)

    // Add other members if provided
    if (members && Array.isArray(members)) {
      for (const member of members) {
        if (member.address && member.address !== createdBy) {
          await GroupMemberService.addMember({
            groupId: group.id,
            walletAddress: member.address,
            name: member.name || `${member.address.slice(0, 6)}...${member.address.slice(-4)}`,
          })
        }
      }
    }

    // Revalidate the app page to show the new group
    revalidatePath('/app')
    
    return { success: true, group }
  } catch (error) {
    console.error('Error creating group:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create group' 
    }
  }
}

export async function getGroupById(groupId: string) {
  try {
    if (!groupId) {
      throw new Error('Group ID is required')
    }

    const group = await GroupService.getGroupById(groupId)
    
    if (!group) {
      throw new Error('Group not found')
    }
    
    return { success: true, group }
  } catch (error) {
    console.error('Error fetching group:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch group' 
    }
  }
}

export async function updateGroup(groupId: string, data: {
  name?: string
  contractAddress?: string
}) {
  try {
    if (!groupId) {
      throw new Error('Group ID is required')
    }

    const group = await GroupService.updateGroup(groupId, data)
    
    if (!group) {
      throw new Error('Group not found')
    }

    // Revalidate the app page
    revalidatePath('/app')
    
    return { success: true, group }
  } catch (error) {
    console.error('Error updating group:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update group' 
    }
  }
}
