'use server'

import { getGroupMembers, getGroupMessages, getUserProfile } from './index'

// Helper to transform database member to frontend format
function transformMember(dbMember: any) {
  return {
    wallet: dbMember.walletAddress,
    name: dbMember.name,
    isActive: dbMember.isActive
  }
}

// Helper to transform database message to frontend format  
async function transformMessage(dbMessage: any) {
  const baseMessage = {
    id: dbMessage.id,
    senderAddress: dbMessage.senderAddress,
    senderName: dbMessage.senderName,
    type: dbMessage.type as 'message' | 'expense',
    content: dbMessage.content || '',
    amount: dbMessage.amount ? dbMessage.amount.toString() : undefined, // Keep as cents, convert in frontend
    participants: dbMessage.participants || [],
    createdAt: dbMessage.createdAt.toISOString(),
    isSabotaged: dbMessage.isSabotaged || false,
    sabotageTarget: dbMessage.sabotageTarget || undefined,
    isSettled: dbMessage.isSettled || false,
    txHash: dbMessage.txHash || undefined,
    sabotageVotes: [] as string[]
  }

  // Load sabotage votes for expense messages
  if (dbMessage.type === 'expense') {
    try {
      const { getSabotageVotes } = await import('./sabotage-actions')
      const votesResult = await getSabotageVotes(dbMessage.id)
      if (votesResult.success && votesResult.votes) {
        baseMessage.sabotageVotes = votesResult.votes.map((vote: any) => vote.voterAddress)
      }
    } catch (error) {
      console.error('Failed to load sabotage votes for message:', dbMessage.id, error)
    }
  }

  return baseMessage
}

// Helper to fetch group data (members + messages) in parallel
export async function getGroupData(groupId: string) {
  try {
    const [membersResult, messagesResult] = await Promise.all([
      getGroupMembers(groupId),
      getGroupMessages(groupId)
    ])

    // Transform messages with async sabotage vote loading
    const transformedMessages = messagesResult.success && messagesResult.messages 
      ? await Promise.all((messagesResult.messages || []).map(transformMessage))
      : []

    return {
      success: true,
      members: membersResult.success ? (membersResult.members || []).map(transformMember) : [],
      messages: transformedMessages,
      errors: {
        members: membersResult.success ? null : membersResult.error,
        messages: messagesResult.success ? null : messagesResult.error,
      }
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch group data',
      members: [],
      messages: [],
      errors: { members: null, messages: null }
    }
  }
}

// Helper to fetch and transform group messages
export async function getTransformedGroupMessages(groupId: string) {
  try {
    const result = await getGroupMessages(groupId)
    
    if (result.success) {
      // Transform messages with async sabotage vote loading
      const transformedMessages = await Promise.all((result.messages || []).map(transformMessage))
      
      return {
        success: true,
        messages: transformedMessages
      }
    } else {
      return {
        success: false,
        error: result.error,
        messages: []
      }
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch messages',
      messages: []
    }
  }
}

// Helper to fetch multiple user profiles
export async function getUserProfiles(walletAddresses: string[]) {
  try {
    const profiles: Record<string, { name: string; emoji?: string }> = {}
    
    await Promise.all(
      walletAddresses.map(async (address) => {
        try {
          const result = await getUserProfile(address)
          if (result.success && result.profile) {
            profiles[address] = {
              name: result.profile.name || `${address.slice(0, 6)}...${address.slice(-4)}`,
              emoji: result.profile.emoji || undefined
            }
          } else {
            // Fallback for addresses without profiles
            profiles[address] = {
              name: `${address.slice(0, 6)}...${address.slice(-4)}`
            }
          }
        } catch (error) {
          console.error(`Failed to fetch profile for ${address}:`, error)
          profiles[address] = {
            name: `${address.slice(0, 6)}...${address.slice(-4)}`
          }
        }
      })
    )

    return { success: true, profiles }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch user profiles',
      profiles: {}
    }
  }
}
