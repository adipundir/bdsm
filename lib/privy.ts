import { mantleSepolia } from './chains'
import type { PrivyClientConfig } from '@privy-io/react-auth'

export const privyConfig = {
  appId: process.env.NEXT_PUBLIC_PRIVY_APP_ID!,
  config: {
    loginMethods: ['email', 'sms', 'google', 'wallet'],
    appearance: {
      theme: 'dark',
      showWalletLoginFirst: false,
    },
    defaultChain: mantleSepolia,
    supportedChains: [mantleSepolia],
    embeddedWallets: {
      createOnLogin: 'users-without-wallets', // Only create for users who don't have wallets
      requireUserPasswordOnCreate: false,
      noPromptOnSignature: false,
      showWalletUIs: true, // Enable Privy's built-in wallet UIs
    },
    smartAccountWallets: {
      createOnLogin: 'users-without-wallets',
      sponsorGas: true,
    },
    externalWallets: {
      metamask: {},
      walletConnect: {
        enabled: true,
      },
      coinbaseWallet: {},
    },
  } as PrivyClientConfig,
}
