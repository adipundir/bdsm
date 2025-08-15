import { createConfig, http } from 'wagmi'
import { mantleSepolia } from '@/lib/chains'
import { sepolia } from 'viem/chains'

// Back to Mantle Sepolia for production
export const config = createConfig({
  chains: [mantleSepolia],
  transports: {
    [mantleSepolia.id]: http(),
  },
})

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}
