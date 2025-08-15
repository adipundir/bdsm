import { mantleSepolia } from '@/lib/chains'

export const privyConfig = {
  appId: process.env.NEXT_PUBLIC_PRIVY_APP_ID!,
  config: {
    appearance: {
      theme: 'dark' as 'dark',
    },
    defaultChain: mantleSepolia,
    supportedChains: [mantleSepolia],
    // Enable embedded wallets with smart account upgrade
    embeddedWallets: {
      createOnLogin: 'users-without-wallets' as const,
      requireUserPasswordOnCreate: false,
      noPromptOnSignature: false,
    },
    // Smart account configuration with Pimlico integration
    smartAccountWallets: {
      enabled: true,
      // Pimlico will be configured in the Privy dashboard
    },
    // External wallet support for smart accounts
    externalWallets: {
      metamask: {
        connectionOptions: 'smartWalletOnly' as const,
      },
      coinbaseWallet: {
        connectionOptions: 'smartWalletOnly' as const,
      },
      walletConnect: {
        enabled: true,
        connectionOptions: 'smartWalletOnly' as const,
      },
    },
  },
}
