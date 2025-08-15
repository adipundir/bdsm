"use client"

import { useState, useEffect } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import { BDSMContract, BDSM_ABI, BDSM_CONTRACT_ADDRESS } from '@/lib/contracts'
import { sendSponsoredTransaction, isGaslessAvailable } from '@/lib/smart-account'
import { encodeFunctionData } from 'viem'

export function useUserName() {
  const [userName, setUserName] = useState<string>('')
  const [userEmoji, setUserEmoji] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const { user, authenticated } = usePrivy()
  const { wallets } = useWallets()

  useEffect(() => {
    const loadUserProfile = async () => {
      setIsLoading(true)
      
      // Only load from contract if user is authenticated
      if (authenticated && user?.wallet?.address) {
        try {
          console.log('📡 Fetching user profile from contract...')
          const [contractName, contractEmoji] = await Promise.all([
            BDSMContract.getUserName(user.wallet.address as `0x${string}`),
            BDSMContract.getUserEmoji(user.wallet.address as `0x${string}`)
          ])
          
          setUserName(contractName || '')
          setUserEmoji(contractEmoji || '')
          
          if (contractName) {
            console.log('✅ Loaded name from contract:', contractName)
          }
          if (contractEmoji) {
            console.log('✅ Loaded emoji from contract:', contractEmoji)
          }
          
        } catch (error) {
          console.log('⚠️ Contract not available, user has no profile yet')
          setUserName('')
          setUserEmoji('')
        }
      } else {
        // Clear data if not authenticated
        setUserName('')
        setUserEmoji('')
      }
      
      setIsLoading(false)
    }

    loadUserProfile()
  }, [authenticated, user?.wallet?.address])

  const saveName = async (name: string) => {
    if (!authenticated || !user?.wallet?.address) {
      console.error('❌ Cannot save name: wallet not connected')
      return
    }

    const trimmedName = name.trim()
    if (!trimmedName) {
      console.error('❌ Cannot save empty name')
      return
    }

    try {
      // Check if gasless transactions are available
      if (!isGaslessAvailable()) {
        console.error('❌ Gasless transactions not configured')
        return
      }

      // Check if wallets are available
      if (!wallets || wallets.length === 0) {
        console.error('❌ No wallets available')
        return
      }

      // Encode the function call
      const data = encodeFunctionData({
        abi: BDSM_ABI,
        functionName: 'setUserName',
        args: [trimmedName],
      })

      // Send gasless transaction
      const txHash = await sendSponsoredTransaction(wallets, {
        to: BDSM_CONTRACT_ADDRESS,
        data,
        value: BigInt(0)
      })

      console.log('📝 Gasless transaction submitted:', trimmedName)
      console.log('✅ Transaction hash:', txHash)
      
      // Optimistically update UI
      setUserName(trimmedName)
    } catch (error) {
      console.error('❌ Failed to save name to contract:', error)
    }
  }

  const saveProfile = async (name: string, emoji: string) => {
    if (!authenticated || !user?.wallet?.address) {
      console.error('❌ Cannot save profile: wallet not connected')
      return
    }

    const trimmedName = name.trim()
    if (!trimmedName || !emoji) {
      console.error('❌ Cannot save empty name or emoji')
      return
    }

    try {
      // Check if gasless transactions are available
      if (!isGaslessAvailable()) {
        console.error('❌ Gasless transactions not configured')
        return
      }

      // Check if wallets are available
      if (!wallets || wallets.length === 0) {
        console.error('❌ No wallets available')
        return
      }

      // Encode the function call
      const data = encodeFunctionData({
        abi: BDSM_ABI,
        functionName: 'setUserProfile',
        args: [trimmedName, emoji],
      })

      // Send gasless transaction
      const txHash = await sendSponsoredTransaction(wallets, {
        to: BDSM_CONTRACT_ADDRESS,
        data,
        value: BigInt(0)
      })

      console.log('📝 Gasless profile transaction submitted:', { name: trimmedName, emoji })
      console.log('✅ Transaction hash:', txHash)
      
      // Optimistically update UI
      setUserName(trimmedName)
      setUserEmoji(emoji)
    } catch (error) {
      console.error('❌ Failed to save profile to contract:', error)
    }
  }

  const clearProfile = () => {
    setUserName('')
    setUserEmoji('')
  }

  return {
    userName,
    userEmoji,
    isLoading,
    saveName,
    saveProfile,
    clearProfile,
    hasName: !!userName
  }
}
