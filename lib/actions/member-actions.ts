'use server'

import { GroupMemberService } from '@/lib/db/services'
import { revalidatePath } from 'next/cache'

export async function getGroupMembers(groupId: string) {
  try {
    if (!groupId) {
      throw new Error('Group ID is required')
    }

    const members = await GroupMemberService.getGroupMembers(groupId)
    return { success: true, members }
  } catch (error) {
    console.error('Error fetching group members:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch group members' 
    }
  }
}

export async function addGroupMember(data: {
  groupId: string
  walletAddress: string
  name: string
}) {
  try {
    const { groupId, walletAddress, name } = data

    if (!groupId || !walletAddress || !name) {
      throw new Error('Group ID, wallet address, and name are required')
    }

    // Check if user is already a member
    const isMember = await GroupMemberService.isMember(groupId, walletAddress)
    if (isMember) {
      throw new Error('User is already a member of this group')
    }

    const member = await GroupMemberService.addMember({
      groupId,
      walletAddress,
      name,
    })

    // Revalidate the app page to show the new member
    revalidatePath('/app')
    
    return { success: true, member }
  } catch (error) {
    console.error('Error adding group member:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to add group member' 
    }
  }
}

export async function removeGroupMember(groupId: string, walletAddress: string) {
  try {
    if (!groupId || !walletAddress) {
      throw new Error('Group ID and wallet address are required')
    }

    const success = await GroupMemberService.removeMember(groupId, walletAddress)
    
    if (!success) {
      throw new Error('Member not found or already removed')
    }

    // Revalidate the app page
    revalidatePath('/app')
    
    return { success: true }
  } catch (error) {
    console.error('Error removing group member:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to remove group member' 
    }
  }
}

export async function checkMembership(groupId: string, walletAddress: string) {
  try {
    if (!groupId || !walletAddress) {
      throw new Error('Group ID and wallet address are required')
    }

    const isMember = await GroupMemberService.isMember(groupId, walletAddress)
    return { success: true, isMember }
  } catch (error) {
    console.error('Error checking membership:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to check membership' 
    }
  }
}
