import { type Address } from 'viem'

// Check if gasless transactions are available
export const isGaslessAvailable = () => {
  return true // Privy + smart wallets configured in dashboard
}

// Send transaction using smart wallet client or regular wallet
export const sendSponsoredTransaction = async (
  walletOrClient: any,
  transaction: {
    to: Address
    value?: bigint
    data?: `0x${string}`
  }
) => {
  const isSmartClient = !walletOrClient?.address // Smart client doesn't have address property
  console.log(`🚀 Sending transaction via ${isSmartClient ? 'Smart Wallet Client (Paymaster)' : 'Regular Wallet'}...`)
  console.log('📋 Transaction:', transaction)
  console.log('📋 Wallet/Client:', {
    available: !!walletOrClient,
    isSmartClient,
    address: walletOrClient?.address || 'smart_client',
    methods: walletOrClient ? Object.getOwnPropertyNames(walletOrClient).filter(prop => typeof walletOrClient[prop] === 'function') : [],
    type: walletOrClient?.walletClientType || 'smart_client',
    connector: walletOrClient?.connectorType || 'smart_wallet'
  })
  
  try {
    if (!walletOrClient) {
      throw new Error('No wallet or client available for transactions.')
    }

    let txHash: string

    // Try different transaction methods
    if (typeof walletOrClient.sendTransaction === 'function') {
      console.log('✅ Using sendTransaction method')
      txHash = await walletOrClient.sendTransaction({
        to: transaction.to,
        value: transaction.value || BigInt(0),
        data: transaction.data || '0x',
      })
    } else if (typeof walletOrClient.request === 'function') {
      console.log('✅ Using request method with eth_sendTransaction')
      txHash = await walletOrClient.request({
        method: 'eth_sendTransaction',
        params: [{
          to: transaction.to,
          value: `0x${(transaction.value || BigInt(0)).toString(16)}`,
          data: transaction.data || '0x',
          from: walletOrClient.address,
        }]
      })
    } else {
      throw new Error('No transaction method available on wallet/client')
    }
    
    console.log('✅ Transaction sent successfully:', txHash)
    
    // Don't show toast here - let the calling function handle success messages
    return txHash
  } catch (error) {
    console.error('❌ Transaction failed:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      errorDetails: error,
      walletType: walletOrClient?.walletClientType || 'unknown',
      walletConnector: walletOrClient?.connectorType || 'unknown',
      isSmartClient,
      timestamp: new Date().toISOString()
    })
    
    // Show error notification with more context
    if (typeof window !== 'undefined') {
      const { toast } = await import('sonner')
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      const walletType = isSmartClient ? 'Smart Wallet' : 'Regular Wallet'
      
      toast.error(`❌ ${walletType} Transaction Failed`, {
        description: errorMessage.includes('UserOperation') 
          ? 'Smart wallet simulation failed - trying fallback'
          : errorMessage,
        duration: 7000,
      })
    }
    
    throw error
  }
}
