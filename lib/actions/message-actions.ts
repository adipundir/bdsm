'use server'

import { MessageService, GroupMemberService, SabotageVoteService } from '@/lib/db/services'
import { revalidatePath } from 'next/cache'

export async function getGroupMessages(groupId: string, type?: 'expense') {
  try {
    if (!groupId) {
      throw new Error('Group ID is required')
    }

    let messages
    if (type === 'expense') {
      messages = await MessageService.getGroupExpenses(groupId)
    } else {
      messages = await MessageService.getGroupMessages(groupId)
    }

    return { success: true, messages }
  } catch (error) {
    console.error('Error fetching messages:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch messages' 
    }
  }
}

export async function createMessage(data: {
  groupId: string
  senderAddress: string
  senderName: string
  type: string
  content?: string
  amount?: number
  participants?: string[]
  txHash?: string
}) {
  try {
    const { 
      groupId,
      senderAddress, 
      senderName, 
      type, 
      content, 
      amount, 
      participants, 
      txHash 
    } = data

    if (!groupId || !senderAddress || !senderName || !type) {
      throw new Error('Group ID, senderAddress, senderName, and type are required')
    }

    // Verify sender is a member of the group
    console.log(`Checking if ${senderAddress} is member of group ${groupId}`)
    const isMember = await GroupMemberService.isMember(groupId, senderAddress)
    console.log(`Is member: ${isMember}`)
    
    if (!isMember) {
      throw new Error('Sender is not a member of this group')
    }

    const message = await MessageService.createMessage({
      groupId,
      senderAddress,
      senderName,
      type,
      content,
      amount: amount ? Math.round(amount * 100) : null, // Convert to cents
      participants: participants || [],
      txHash,
      isSettled: false,
    })

    // Revalidate the app page to show the new message
    revalidatePath('/app')
    
    return { success: true, message }
  } catch (error) {
    console.error('Error creating message:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create message' 
    }
  }
}

export async function updateMessage(messageId: string, data: {
  content?: string
  isSettled?: boolean
  isSabotaged?: boolean
  sabotageTarget?: string
  txHash?: string
}) {
  try {
    if (!messageId) {
      throw new Error('Message ID is required')
    }

    const message = await MessageService.updateMessage(messageId, data)
    
    if (!message) {
      throw new Error('Message not found')
    }

    // Revalidate the app page
    revalidatePath('/app')
    
    return { success: true, message }
  } catch (error) {
    console.error('Error updating message:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update message' 
    }
  }
}

export async function settleExpense(messageId: string, txHash: string, payerAddress: string) {
  try {
    if (!messageId || !txHash || !payerAddress) {
      throw new Error('Message ID, transaction hash, and payer address are required')
    }

    // Update the message to mark it as settled
    const message = await MessageService.updateMessage(messageId, {
      isSettled: true,
      txHash
    })
    
    if (!message) {
      throw new Error('Message not found')
    }

    // Revalidate the app page
    revalidatePath('/app')
    
    return { success: true, message }
  } catch (error) {
    console.error('Error settling expense:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to settle expense' 
    }
  }
}

export async function deleteMessage(messageId: string) {
  try {
    if (!messageId) {
      throw new Error('Message ID is required')
    }

    const success = await MessageService.deleteMessage(messageId)
    
    if (!success) {
      throw new Error('Message not found')
    }

    // Revalidate the app page
    revalidatePath('/app')
    
    return { success: true }
  } catch (error) {
    console.error('Error deleting message:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to delete message' 
    }
  }
}
