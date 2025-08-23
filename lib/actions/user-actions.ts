'use server'

import { UserProfileService } from '@/lib/db/services'
import { revalidatePath } from 'next/cache'

export async function getUserProfile(walletAddress: string) {
  try {
    if (!walletAddress) {
      throw new Error('Wallet address is required')
    }

    const profile = await UserProfileService.getProfile(walletAddress)
    return { success: true, profile }
  } catch (error) {
    console.error('Error fetching profile:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch profile' 
    }
  }
}

export async function upsertUserProfile(data: {
  walletAddress: string
  name: string
  emoji?: string
}) {
  try {
    const { walletAddress, name, emoji } = data

    if (!walletAddress || !name) {
      throw new Error('Wallet address and name are required')
    }

    const profile = await UserProfileService.upsertProfile({
      walletAddress,
      name,
      emoji,
    })

    // Revalidate any pages that might show this profile
    revalidatePath('/app')
    
    return { success: true, profile }
  } catch (error) {
    console.error('Error saving profile:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to save profile' 
    }
  }
}

export async function updateUserProfile(walletAddress: string, data: {
  name?: string
  emoji?: string
}) {
  try {
    if (!walletAddress) {
      throw new Error('Wallet address is required')
    }

    const profile = await UserProfileService.updateProfile(walletAddress, data)
    
    if (!profile) {
      throw new Error('Profile not found')
    }

    // Revalidate any pages that might show this profile
    revalidatePath('/app')
    
    return { success: true, profile }
  } catch (error) {
    console.error('Error updating profile:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update profile' 
    }
  }
}
