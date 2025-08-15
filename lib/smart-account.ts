import { http, createPublicClient, type Address } from 'viem'
import { mantleSepolia } from './chains'
import { createSmartAccountClient } from 'permissionless'
import { toSimpleSmartAccount } from 'permissionless/accounts'
import { createPimlicoClient } from 'permissionless/clients/pimlico'
import { entryPoint07Address } from 'viem/account-abstraction'

export const PIMLICO_API_KEY = process.env.NEXT_PUBLIC_PIMLICO_API_KEY!
export const SPONSORSHIP_POLICY_ID = process.env.NEXT_PUBLIC_SPONSORSHIP_POLICY_ID

// Public client for reading blockchain data
export const publicClient = createPublicClient({
  transport: http("https://rpc.sepolia.mantle.xyz"),
  chain: mantleSepolia,
})

// Check if gasless transactions are available
export const isGaslessAvailable = () => {
  return !!(PIMLICO_API_KEY && SPONSORSHIP_POLICY_ID)
}

// Create smart account client using Pimlico
const createSmartAccount = async (embeddedWallet: any) => {
  const pimlicoUrl = `https://api.pimlico.io/v2/mantle-sepolia/rpc?apikey=${PIMLICO_API_KEY}`

  const pimlicoClient = createPimlicoClient({
    transport: http(pimlicoUrl),
    entryPoint: {
      address: entryPoint07Address,
      version: '0.7',
    },
  })

  const owner = await embeddedWallet.getEthereumProvider()
  
  if (!owner) {
    throw new Error('No owner found')
  }

  const simpleSmartAccount = await toSimpleSmartAccount({
    owner: owner,
    client: publicClient,
    entryPoint: {
      address: entryPoint07Address,
      version: '0.7',
    },
  })

  const smartAccountClient = createSmartAccountClient({
    account: simpleSmartAccount,
    chain: mantleSepolia,
    bundlerTransport: http(pimlicoUrl),
    paymaster: pimlicoClient,
    userOperation: {
      estimateFeesPerGas: async () => {
        return (await pimlicoClient.getUserOperationGasPrice()).fast
      },
    },
  })

  return smartAccountClient
}

// Send sponsored transaction using Privy + Pimlico smart account
export const sendSponsoredTransaction = async (
  wallets: any[],
  transaction: {
    to: Address
    value?: bigint
    data?: `0x${string}`
  }
) => {
  console.log('🚀 Sending sponsored transaction via Privy + Pimlico...')
  console.log('📋 Transaction:', transaction)
  
  try {
    // Find the best wallet to use (prefer embedded, fallback to any connected wallet)
    let walletToUse = wallets.find(
      (wallet) => wallet.walletClientType === 'privy'
    )
    
    // If no embedded wallet, use the first available wallet
    if (!walletToUse && wallets.length > 0) {
      walletToUse = wallets[0]
      console.log('🔄 Using external wallet for smart account:', walletToUse.walletClientType)
    }
    
    if (!walletToUse) {
      throw new Error('No wallet found')
    }

    // Create smart account client
    const smartAccountClient = await createSmartAccount(walletToUse)
    
    // Send transaction through smart account (automatically sponsored)
    const txHash = await smartAccountClient.sendTransaction({
      to: transaction.to,
      value: transaction.value || BigInt(0),
      data: transaction.data || '0x',
    })
    
    console.log('✅ Gasless transaction sent:', txHash)
    
    // Show success feedback to user
    if (typeof window !== 'undefined') {
      // Simple success notification
      const notification = document.createElement('div')
      notification.innerHTML = `
        <div style="
          position: fixed; 
          top: 20px; 
          right: 20px; 
          background: #10b981; 
          color: white; 
          padding: 12px 16px; 
          border-radius: 8px; 
          font-size: 14px; 
          font-weight: 500;
          z-index: 9999;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          animation: slideIn 0.3s ease-out;
        ">
          ✅ Transaction sent successfully!
        </div>
        <style>
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
        </style>
      `
      document.body.appendChild(notification)
      
      // Remove after 3 seconds
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification)
        }
      }, 3000)
    }
    
    return txHash
  } catch (error) {
    console.error('❌ Transaction failed:', error)
    throw error
  }
}
