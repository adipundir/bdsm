"use client"

import { useState } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import { sendSponsoredTransaction, isGaslessAvailable } from '@/lib/smart-account'
import { encodeFunctionData, type Address } from 'viem'

export interface GaslessTransactionOptions {
  to: Address
  value?: bigint
  data?: `0x${string}`
}

export const useGaslessTransaction = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { authenticated } = usePrivy()
  const { wallets } = useWallets()

  const sendGaslessTransaction = async (options: GaslessTransactionOptions) => {
    setIsLoading(true)
    setError(null)

    try {
      if (!isGaslessAvailable()) {
        throw new Error('Gasless transactions not configured')
      }

      if (!authenticated) {
        throw new Error('User not authenticated')
      }

      // Check if wallets are available
      if (!wallets || wallets.length === 0) {
        throw new Error('No wallets connected')
      }

      console.log('🚀 Sending gasless transaction...')
      console.log('📋 Transaction details:', options)
      console.log('🔗 Available wallets:', wallets.length)

      // Send the transaction via Privy + Pimlico smart account
      const txHash = await sendSponsoredTransaction(wallets, options)

      console.log('✅ Gasless transaction sent:', txHash)
      return txHash
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Transaction failed'
      console.error('❌ Gasless transaction failed:', err)
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  // Helper for ERC-20 transfers
  const sendGaslessERC20Transfer = async (
    tokenAddress: Address,
    recipient: Address,
    amount: bigint
  ) => {
    const data = encodeFunctionData({
      abi: [
        {
          name: 'transfer',
          type: 'function',
          stateMutability: 'nonpayable',
          inputs: [
            { name: 'to', type: 'address' },
            { name: 'amount', type: 'uint256' }
          ],
          outputs: [{ name: '', type: 'bool' }]
        }
      ],
      functionName: 'transfer',
      args: [recipient, amount]
    })

    return sendGaslessTransaction({
      to: tokenAddress,
      data,
    })
  }

  // Helper for ETH/MNT transfers
  const sendGaslessETHTransfer = async (
    recipient: Address,
    amount: bigint
  ) => {
    return sendGaslessTransaction({
      to: recipient,
      value: amount,
    })
  }

  return {
    sendGaslessTransaction,
    sendGaslessERC20Transfer,
    sendGaslessETHTransfer,
    isLoading,
    error,
    isGaslessAvailable: isGaslessAvailable(),
  }
}
