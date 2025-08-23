'use server'

import { SabotageVoteService, MessageService } from '@/lib/db/services'
import { revalidatePath } from 'next/cache'

export async function addSabotageVote(data: {
  messageId: string
  voterAddress: string
}) {
  try {
    const { messageId, voterAddress } = data

    if (!messageId || !voterAddress) {
      throw new Error('Message ID and voter address are required')
    }

    // Check if user has already voted
    const hasVoted = await SabotageVoteService.hasUserVoted(messageId, voterAddress)
    if (hasVoted) {
      throw new Error('User has already voted for sabotage on this message')
    }

    const vote = await SabotageVoteService.addVote({
      messageId,
      voterAddress,
    })

    // Revalidate the app page to show the new vote
    revalidatePath('/app')
    
    return { success: true, vote }
  } catch (error) {
    console.error('Error adding sabotage vote:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to add sabotage vote' 
    }
  }
}

export async function getSabotageVotes(messageId: string) {
  try {
    if (!messageId) {
      throw new Error('Message ID is required')
    }

    const votes = await SabotageVoteService.getMessageVotes(messageId)
    return { success: true, votes }
  } catch (error) {
    console.error('Error fetching sabotage votes:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch sabotage votes' 
    }
  }
}

export async function processSabotage(data: {
  messageId: string
  participantAddresses: string[]
  sabotageTarget: string
}) {
  try {
    const { messageId, participantAddresses, sabotageTarget } = data

    if (!messageId || !participantAddresses || !sabotageTarget) {
      throw new Error('Message ID, participant addresses, and sabotage target are required')
    }

    // Get current votes
    const votes = await SabotageVoteService.getMessageVotes(messageId)
    const voteCount = votes.length
    
    // Calculate threshold: exclude creator, need 67% of remaining participants
    const eligibleVoters = participantAddresses.length - 1 // Exclude expense creator
    const requiredVotes = Math.max(1, Math.ceil(eligibleVoters * 0.67))

    if (voteCount < requiredVotes) {
      throw new Error(`Not enough votes for sabotage. Need ${requiredVotes}, have ${voteCount}`)
    }

    // Update the message to mark it as sabotaged
    const message = await MessageService.updateMessage(messageId, {
      isSabotaged: true,
      sabotageTarget,
    })

    if (!message) {
      throw new Error('Message not found')
    }

    // Revalidate the app page
    revalidatePath('/app')
    
    return { success: true, message }
  } catch (error) {
    console.error('Error processing sabotage:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to process sabotage' 
    }
  }
}

export async function checkUserVoted(messageId: string, voterAddress: string) {
  try {
    if (!messageId || !voterAddress) {
      throw new Error('Message ID and voter address are required')
    }

    const hasVoted = await SabotageVoteService.hasUserVoted(messageId, voterAddress)
    return { success: true, hasVoted }
  } catch (error) {
    console.error('Error checking user vote:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to check user vote' 
    }
  }
}
