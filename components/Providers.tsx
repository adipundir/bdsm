"use client"

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PrivyProvider } from '@privy-io/react-auth'
import { SmartWalletsProvider } from '@privy-io/react-auth/smart-wallets'
import { WagmiProvider } from '@privy-io/wagmi'
import { config } from '@/lib/wagmi'
import { privyConfig } from '@/lib/privy'
import { Toaster } from "@/components/ui/sonner"
import { useEffect } from 'react'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry token price errors
        if (error?.message?.includes('Unable to fetch token price')) {
          return false
        }
        // Don't retry chain ID 5003 errors
        if (error?.message?.includes('chain with id 5003')) {
          return false
        }
        // Retry other errors up to 2 times
        return failureCount < 2
      },
      onError: (error: any) => {
        // Only log non-token-price errors to reduce console noise
        if (!error?.message?.includes('Unable to fetch token price') && 
            !error?.message?.includes('chain with id 5003')) {
          console.warn('🔍 Query Error:', {
            error: error.message,
            errorDetails: error,
            timestamp: new Date().toISOString()
          })
        }
      }
    }
  }
})

// Global error handler for unhandled errors
function ErrorHandler() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.message.includes('Unable to fetch token price') || 
          event.message.includes('chain with id 5003')) {
        // Suppress these expected testnet errors - they're harmless
        console.debug('🔇 Suppressed testnet token price error:', {
          message: event.message,
          timestamp: new Date().toISOString()
        })
        // Prevent the error from propagating
        event.preventDefault()
      }
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason
      if (reason && (
        (typeof reason === 'string' && reason.includes('Unable to fetch token price')) ||
        (reason.message && reason.message.includes('Unable to fetch token price')) ||
        (reason.message && reason.message.includes('chain with id 5003'))
      )) {
        // Suppress these expected testnet errors
        console.debug('🔇 Suppressed testnet token price promise rejection:', {
          reason: reason.message || reason,
          timestamp: new Date().toISOString()
        })
        // Prevent the error from propagating
        event.preventDefault()
      }
    }

    window.addEventListener('error', handleError)
    window.addEventListener('unhandledrejection', handleUnhandledRejection)

    return () => {
      window.removeEventListener('error', handleError)
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
    }
  }, [])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={privyConfig.appId}
      config={privyConfig.config}
    >
      <SmartWalletsProvider>
        <QueryClientProvider client={queryClient}>
          <WagmiProvider config={config}>
            <ErrorHandler />
            {children}
            <Toaster />
          </WagmiProvider>
        </QueryClientProvider>
      </SmartWalletsProvider>
    </PrivyProvider>
  )
}
