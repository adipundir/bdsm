# Privy Integration Setup Guide

## Overview

BDSM now uses **Privy** for wallet authentication and smart account management. Privy provides a much better user experience with multiple login methods and robust smart account support.

## Why Privy?

✅ **Actively Maintained** - Unlike Batua, Privy is actively developed and supported  
✅ **Multiple Login Methods** - Email, SMS, social logins, wallet connections  
✅ **Smart Accounts** - Built-in smart account support with gasless transactions  
✅ **Better UX** - Smooth onboarding without seed phrases  
✅ **Cross-Platform** - Works on all devices and browsers  
✅ **Mantle Support** - Full support for Mantle Sepolia and mainnet  

## Setup Steps

### 1. Create Privy Account

1. **Visit**: [https://dashboard.privy.io](https://dashboard.privy.io)
2. **Sign up** for a free Privy account
3. **Create a new app** for your project
4. **Copy your App ID** from the dashboard

### 2. Configure Environment Variables

Update your `.env.local` file:

```env
# Required: Privy App ID from https://dashboard.privy.io
NEXT_PUBLIC_PRIVY_APP_ID=clp2f3q0s000008ia8p2wdq1h

# Optional: Keep for future smart account features
NEXT_PUBLIC_PIMLICO_API_KEY=pim_LBJuKABMkbtMrgWyFzS7LN
NEXT_PUBLIC_SPONSORSHIP_POLICY_ID=sp_flashy_millenium_guard
```

### 3. Configure Allowed Domains

In your Privy dashboard:

1. **Go to Settings** → **Domains**
2. **Add your domains**:
   - `localhost:3000` (development)
   - `localhost:3001` (if using different port)
   - `your-production-domain.vercel.app` (production)

### 4. Restart Development Server

```bash
npm run dev
```

## Features

### 🔐 **Authentication Methods**

- **Email/SMS**: Passwordless login with verification codes
- **Social Logins**: Google, Apple, Twitter, Discord, GitHub
- **Wallet Connection**: MetaMask, Coinbase, WalletConnect
- **Embedded Wallets**: Automatically created for users without wallets

### 🧠 **Smart Account Features**

- **Gasless Transactions**: Users don't need to hold MNT for gas
- **Batch Transactions**: Multiple operations in one transaction
- **Account Recovery**: Social recovery without seed phrases
- **Cross-Device**: Access wallet from any device

### 🎨 **User Experience**

- **No Seed Phrases**: Users never see or manage private keys
- **Instant Onboarding**: Connect with email/phone in seconds
- **Persistent Sessions**: Stay logged in across visits
- **Mobile Optimized**: Works perfectly on mobile devices

## Configuration Details

### Privy Provider Setup

```typescript
// lib/privy.ts
export const privyConfig = {
  appId: process.env.NEXT_PUBLIC_PRIVY_APP_ID!,
  config: {
    appearance: {
      theme: 'dark',
      accentColor: '#ffffff',
    },
    loginMethods: ['email', 'sms', 'wallet', 'google', 'apple'],
    embeddedWallets: {
      createOnLogin: 'users-without-wallets',
      requireUserPasswordOnCreate: false,
    },
    defaultChain: mantleSepolia,
    supportedChains: [mantleSepolia],
  },
}
```

### Wagmi Integration

```typescript
// components/Providers.tsx
<PrivyProvider appId={privyConfig.appId} config={privyConfig.config}>
  <QueryClientProvider client={queryClient}>
    <PrivyWagmiConnector wagmiConfig={config}>
      <WagmiProvider config={config}>
        {children}
      </WagmiProvider>
    </PrivyWagmiConnector>
  </QueryClientProvider>
</PrivyProvider>
```

## Usage Examples

### Basic Authentication

```typescript
import { usePrivy } from '@privy-io/react-auth'

function MyComponent() {
  const { login, logout, ready, authenticated, user } = usePrivy()
  
  if (!ready) return <div>Loading...</div>
  
  if (authenticated) {
    return (
      <div>
        <p>Welcome {user?.email?.address}!</p>
        <button onClick={logout}>Logout</button>
      </div>
    )
  }
  
  return <button onClick={login}>Login</button>
}
```

### Wallet Integration

```typescript
import { useAccount, useBalance } from 'wagmi'

function WalletInfo() {
  const { address } = useAccount()
  const { data: balance } = useBalance({ address })
  
  return (
    <div>
      <p>Address: {address}</p>
      <p>Balance: {balance?.formatted} {balance?.symbol}</p>
    </div>
  )
}
```

## Smart Account Benefits

### For Users
- **No Gas Fees**: Transactions are sponsored
- **Easy Recovery**: Recover account with email/social
- **Multi-Device**: Access from any device
- **No Technical Knowledge**: No need to understand private keys

### For Developers
- **Better Conversion**: Users don't need existing wallets
- **Lower Support**: Fewer user issues with wallet setup
- **Programmable**: Custom logic for transaction approval
- **Analytics**: Better user tracking and insights

## Troubleshooting

### Common Issues

**"App ID not found"**
- Check that `NEXT_PUBLIC_PRIVY_APP_ID` is set correctly
- Verify the App ID in your Privy dashboard

**"Domain not allowed"**
- Add your domain to allowed domains in Privy dashboard
- Check both `localhost:3000` and production domains

**"Login not working"**
- Clear browser cache and cookies
- Check browser console for errors
- Verify network connectivity

**"Wallet not connecting"**
- Make sure you're on Mantle Sepolia network
- Check that wallet is unlocked
- Try refreshing the page

### Debug Mode

Enable debug logging:

```typescript
// Add to your component
useEffect(() => {
  if (authenticated && user) {
    console.log('User:', user)
    console.log('Linked accounts:', user.linkedAccounts)
    console.log('Wallet:', user.wallet)
  }
}, [authenticated, user])
```

## Migration from Batua

The migration is complete! Key changes:

- ❌ **Removed**: All Batua-related code and dependencies
- ✅ **Added**: Privy authentication and smart accounts
- 🔄 **Updated**: All wallet components to use Privy
- 🎨 **Improved**: Better UX with multiple login methods

## Next Steps

1. **Get your Privy App ID** from the dashboard
2. **Update the environment variable**
3. **Test the login flow** with different methods
4. **Configure smart account features** as needed
5. **Deploy to production** with proper domain configuration

## Resources

- **Privy Dashboard**: https://dashboard.privy.io
- **Privy Docs**: https://docs.privy.io
- **Privy Discord**: https://discord.gg/privy
- **GitHub Examples**: https://github.com/privy-io/create-privy-app
