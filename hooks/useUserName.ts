"use client"

import { useState, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { toast } from 'sonner'

export function useUserName() {
  const [userName, setUserName] = useState<string>('')
  const [userEmoji, setUserEmoji] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const { user, authenticated, ready } = usePrivy()

  useEffect(() => {
    const loadUserProfile = async () => {
      setIsLoading(true)
      
      try {
        if (!ready || !authenticated || !user?.wallet?.address) {
          console.log('⏳ Waiting for authentication...')
          setUserName('')
          setUserEmoji('')
          // Keep loading true until authentication is complete
          setIsLoading(true)
          return
        }

        const userAddress = user.wallet.address
        console.log('🔍 Loading profile from database for:', userAddress)
        
        // Load profile from database using server action
        const { getUserProfile } = await import('@/lib/actions')
        const result = await getUserProfile(userAddress)
        
        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch profile')
        }
        
        const profile = result.profile
        
        setUserName(profile?.name || '')
        setUserEmoji(profile?.emoji || '')
        
        if (profile?.name) {
          console.log('✅ Loaded name from database:', profile.name)
        }
        if (profile?.emoji) {
          console.log('✅ Loaded emoji from database:', profile.emoji)
        }
        
        if (!profile?.name && !profile?.emoji) {
          console.log('💡 No profile found in database, user needs to set name/emoji')
        }
        
      } catch (error) {
        console.log('⚠️ Error loading profile from database:', error)
        setUserName('')
        setUserEmoji('')
      }
      
      setIsLoading(false)
    }

    loadUserProfile()
  }, [ready, authenticated, user?.wallet?.address])

  const saveName = async (name: string) => {
    if (!ready || !authenticated || !user?.wallet?.address) {
      console.error('❌ Cannot save name: user not authenticated')
      return
    }

    if (!name.trim()) {
      console.error('❌ Cannot save empty name')
      return
    }

    try {
      console.log('🚀 Saving name to database:', name)

      const { upsertUserProfile } = await import('@/lib/actions')
      const result = await upsertUserProfile({
        walletAddress: user.wallet.address,
        name: name.trim(),
        emoji: userEmoji, // Keep existing emoji
      })

      if (!result.success) {
        throw new Error(result.error || 'Failed to save name')
      }

      console.log('✅ Name saved to database successfully:', result.profile?.id)
      
      setUserName(name)
      toast.success(`Welcome, ${name}! 👋`, {
        description: 'Your profile has been saved successfully',
        duration: 4000,
      })
      
    } catch (error) {
      console.error('❌ Failed to save name to database:', error)
      toast.error('❌ Failed to save name')
      throw error
    }
  }

  const saveProfile = async (name: string, emoji: string) => {
    if (!ready || !authenticated || !user?.wallet?.address) {
      console.error('❌ Cannot save profile: user not authenticated')
      return
    }

    if (!name.trim()) {
      console.error('❌ Cannot save profile with empty name')
      return
    }

    try {
      console.log('🚀 Saving profile to database:', { name, emoji })

      const { upsertUserProfile } = await import('@/lib/actions')
      const result = await upsertUserProfile({
        walletAddress: user.wallet.address,
        name: name.trim(),
        emoji: emoji || '',
      })

      if (!result.success) {
        throw new Error(result.error || 'Failed to save profile')
      }

      console.log('✅ Profile saved to database successfully:', result.profile?.id)
      
      setUserName(name)
      setUserEmoji(emoji)
      toast.success(`Welcome to BDSM, ${name}! ${emoji}`, {
        description: 'Your profile is complete. Ready to split some bills!',
        duration: 5000,
      })
      
    } catch (error) {
      console.error('❌ Failed to save profile to database:', error)
      toast.error('❌ Failed to save profile')
      throw error
    }
  }

  const clearProfile = () => {
    setUserName('')
    setUserEmoji('')
  }

  const hasName = userName.trim().length > 0

  return {
    userName,
    userEmoji,
    isLoading,
    saveName,
    saveProfile,
    clearProfile,
    hasName
  }
}