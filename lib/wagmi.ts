import { createConfig } from '@privy-io/wagmi'
import { http } from 'viem'
import { mantleSepolia } from './chains'

// Create wagmi config using Privy's createConfig for smart account support
export const config = createConfig({
  chains: [mantleSepolia],
  transports: {
    [mantleSepolia.id]: http(),
  },
  // Disable automatic token price fetching to prevent testnet errors
  ssr: false,
  storage: undefined, // Disable storage to prevent cached price fetch attempts
})

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}
