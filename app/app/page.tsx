"use client"

import { useState, useRef, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { formatUsd } from '@/lib/currency'
import { toast } from 'sonner'
import { WalletModal } from '@/components/WalletModal'
import { useOffchainGroups } from '@/hooks/useOffchainGroups'
import { useUserName } from '@/hooks/useUserName'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import { useSmartWallets } from '@privy-io/react-auth/smart-wallets'
import { CreateGroupModal } from '@/components/CreateGroupModal'
import { AddExpenseModal } from '@/components/AddExpenseModal'
import { DebtBreakdownModal } from '@/components/DebtBreakdownModal'
import { NamePrompt } from '@/components/NamePrompt'

import { sendSponsoredTransaction } from '@/lib/smart-account'

function AppPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { authenticated, user, ready } = usePrivy()
  const { wallets } = useWallets()
  const { client: smartWalletClient } = useSmartWallets()
  
  // Detect smart wallets and embedded wallets - prioritize smart wallets for paymaster
  const smartAccount = wallets.find(wallet => wallet.connectorType === 'smart_wallet')
  const embeddedWallet = wallets.find(wallet => wallet.walletClientType === 'privy')
  
  // Priority: Smart wallet client > Smart account > Embedded wallet
  const primaryWallet = smartAccount || embeddedWallet || wallets[0]

  // Debug wallet information
  useEffect(() => {
    if (authenticated && wallets.length > 0) {
      console.log('🔍 Wallet Debug Info:', {
        totalWallets: wallets.length,
        smartWalletClient: {
          available: !!smartWalletClient,
          methods: smartWalletClient ? Object.getOwnPropertyNames(smartWalletClient).filter(prop => typeof (smartWalletClient as any)[prop] === 'function') : []
        },
        wallets: wallets.map(w => ({
          address: w.address,
          walletClientType: w.walletClientType,
          connectorType: w.connectorType,
          chainId: w.chainId,
          imported: w.imported,
          hasSendTransaction: typeof (w as any).sendTransaction === 'function',
          hasRequest: typeof (w as any).request === 'function'
        })),
        smartAccount: smartAccount ? {
          address: smartAccount.address,
          type: smartAccount.walletClientType,
          connector: smartAccount.connectorType,
          imported: smartAccount.imported
        } : null,
        embeddedWallet: embeddedWallet ? {
          address: embeddedWallet.address,
          type: embeddedWallet.walletClientType,
          imported: embeddedWallet.imported
        } : null,
        primaryWallet: primaryWallet ? {
          address: primaryWallet.address,
          type: primaryWallet.walletClientType,
          connector: primaryWallet.connectorType,
          imported: primaryWallet.imported
        } : null
      })
    }
  }, [authenticated, wallets, smartWalletClient, smartAccount, embeddedWallet, primaryWallet])
  const { userName, userEmoji, isLoading: nameLoading, saveName, saveProfile, hasName } = useUserName()
  const { groups, isLoading: groupsLoading, refetch: refetchGroups, searchAllGroups } = useOffchainGroups()
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [showCreateGroup, setShowCreateGroup] = useState(false)
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [showNameEdit, setShowNameEdit] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredGroups, setFilteredGroups] = useState(groups)
  const [isSearching, setIsSearching] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [messageInput, setMessageInput] = useState('')
  const [groupMembers, setGroupMembers] = useState<Array<{ wallet: string; name: string; isActive: boolean }>>([])
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [messages, setMessages] = useState<Array<{
    id: string
    senderAddress: string
    senderName: string
    type: 'message' | 'expense'
    content?: string
    amount?: string
    participants?: string[]
    createdAt: string
    sabotageVotes?: string[] // Array of wallet addresses who voted for sabotage
    isSabotaged?: boolean
    sabotageTarget?: string // Wallet address of person who pays everything
    isSettled?: boolean // Whether the expense has been settled
    txHash?: string // Transaction hash of settlement
  }>>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const [userProfiles, setUserProfiles] = useState<Record<string, { name: string; emoji: string }>>({})
  const [loadingProfiles, setLoadingProfiles] = useState(false)

  // Auto-scroll to bottom when new messages are added
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])
  const [userBalance, setUserBalance] = useState<number>(0) // User's balance in the selected group
  const [groupBalances, setGroupBalances] = useState<Record<string, number>>({}) // Balance for each group
  const [isSettling, setIsSettling] = useState(false)
  const [individualDebts, setIndividualDebts] = useState<Record<string, number>>({}) // How much user owes to each person
  const [showDebtModal, setShowDebtModal] = useState(false)

  // Create public client for reading blockchain data


  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Sync selected group with URL parameter
  useEffect(() => {
    const groupId = searchParams.get('group')
    if (groupId && groupId !== selectedGroup) {
      setSelectedGroup(groupId)
    }
  }, [searchParams, selectedGroup])

  // Set initial selected group from URL when groups load
  useEffect(() => {
    if (groups.length > 0 && !selectedGroup) {
      const groupId = searchParams.get('group')
      if (groupId && groups.find(g => g.id === groupId)) {
        setSelectedGroup(groupId)
      }
    }
  }, [groups, selectedGroup, searchParams])

  // Fetch group members and messages when a group is selected
  useEffect(() => {
    const fetchGroupData = async () => {
      if (!selectedGroup) {
        setGroupMembers([])
        setMessages([])
        return
      }

      setLoadingMembers(true)
      setLoadingMessages(true)
      
      try {
        // Fetch members and messages using server actions
        const { getGroupData } = await import('@/lib/actions/helpers')
        const result = await getGroupData(selectedGroup)

        if (result.success) {
          console.log('📋 Fetched group members:', result.members)
          console.log('💬 Fetched group messages:', result.messages)
          setGroupMembers(result.members || [])
          setMessages(result.messages || [])
        } else {
          console.error('Failed to fetch group data:', result.error)
          setGroupMembers([])
          setMessages([])
        }
      } catch (error) {
        console.error('Error fetching group data:', error)
        setGroupMembers([])
        setMessages([])
      } finally {
        setLoadingMembers(false)
        setLoadingMessages(false)
      }
    }

    fetchGroupData()
  }, [selectedGroup])

  // Fetch user profiles for message senders
  useEffect(() => {
    const fetchUserProfiles = async () => {
      if (messages.length === 0) return

      // Get unique sender addresses (excluding current user)
      const uniqueSenders = [...new Set(
        messages
          .map(msg => msg.senderAddress)
          .filter(address => address !== user?.wallet?.address)
      )]

      if (uniqueSenders.length === 0) return

      setLoadingProfiles(true)
      const profiles: Record<string, { name: string; emoji: string }> = {}

      try {
        // Fetch profiles for all unique senders using server action
        const { getUserProfiles } = await import('@/lib/actions/helpers')
        const profilesResult = await getUserProfiles(uniqueSenders)
        
        if (profilesResult.success) {
          // Convert to the expected format with default emoji
          uniqueSenders.forEach(address => {
            const profile = (profilesResult.profiles as Record<string, { name: string; emoji?: string }>)?.[address]
            profiles[address] = {
              name: profile?.name || `${address.slice(0, 6)}...${address.slice(-4)}`,
              emoji: profile?.emoji || '👤'
            }
          })
        } else {
          console.error('Failed to fetch user profiles:', profilesResult.error)
          // Create fallback profiles
          uniqueSenders.forEach(address => {
            profiles[address] = {
              name: `${address.slice(0, 6)}...${address.slice(-4)}`,
              emoji: '👤'
            }
          })
        }

        setUserProfiles(profiles)
      } catch (error) {
        console.error('Error fetching user profiles:', error)
      } finally {
        setLoadingProfiles(false)
      }
    }

    fetchUserProfiles()
  }, [messages, user?.wallet?.address])

  // Calculate user balance and individual debts based on expenses
  useEffect(() => {
    if (!user?.wallet?.address || messages.length === 0) {
      setUserBalance(0)
      setIndividualDebts({})
      return
    }

    let balance = 0
    const userAddress = user.wallet.address
    const debts: Record<string, number> = {} // How much user owes to each person

    messages.forEach(message => {
      if (message.type === 'expense' && message.amount && message.participants && !message.isSettled) {
        const expenseAmount = parseInt(message.amount) / 100 // Convert cents to dollars
        const participantCount = message.participants.length
        
        // Handle sabotaged expenses differently
        if (message.isSabotaged && message.sabotageTarget) {
          // In sabotaged expenses, only the sabotage target owes money
          if (message.senderAddress === userAddress) {
            // User created the expense and gets paid the full amount
            balance += expenseAmount
          } else if (message.sabotageTarget === userAddress) {
            // User is the sabotage target and owes the full amount
            balance -= expenseAmount
            const creditor = message.senderAddress
            debts[creditor] = (debts[creditor] || 0) + expenseAmount
          }
          // Other participants owe nothing in sabotaged expenses
        } else {
          // Normal expense splitting
          const splitAmount = expenseAmount / participantCount

          // If user paid the expense, they are owed money
          if (message.senderAddress === userAddress) {
            balance += expenseAmount - splitAmount // They get back the full amount minus their share
          }
          
          // If user is a participant but didn't pay, they owe money
          if (message.participants.includes(userAddress) && message.senderAddress !== userAddress) {
            balance -= splitAmount
            
            // Track individual debt to the person who paid
            const creditor = message.senderAddress
            debts[creditor] = (debts[creditor] || 0) + splitAmount
          }
        }
      }
    })

    console.log('💰 Debt calculation updated:', {
      userAddress,
      totalMessages: messages.length,
      unsettledExpenses: messages.filter(m => m.type === 'expense' && !m.isSettled).length,
      newBalance: balance,
      individualDebts: debts
    })

    setUserBalance(balance)
    setIndividualDebts(debts)
  }, [messages, user?.wallet?.address])

  // Calculate balances for all groups
  useEffect(() => {
    const calculateGroupBalances = async () => {
      if (!user?.wallet?.address || !authenticated) return

      const balances: Record<string, number> = {}

      // Calculate balance for each group
      for (const group of filteredGroups) {
        try {
          const { getTransformedGroupMessages } = await import('@/lib/actions/helpers')
          const result = await getTransformedGroupMessages(group.id)
          
          if (result.success) {
            const groupMessages = result.messages

            let balance = 0
            const userAddress = user.wallet.address

            groupMessages.forEach((message: any) => {
              if (message.type === 'expense' && message.amount && message.participants && !message.isSettled) {
                const expenseAmount = parseInt(message.amount) / 100 // Convert cents to dollars
                const participantCount = message.participants.length
                
                // Handle sabotaged expenses differently
                if (message.isSabotaged && message.sabotageTarget) {
                  // In sabotaged expenses, only the sabotage target owes money
                  if (message.senderAddress === userAddress) {
                    // User created the expense and gets paid the full amount
                    balance += expenseAmount
                  } else if (message.sabotageTarget === userAddress) {
                    // User is the sabotage target and owes the full amount
                    balance -= expenseAmount
                  }
                  // Other participants owe nothing in sabotaged expenses
                } else {
                  // Normal expense splitting
                  const splitAmount = expenseAmount / participantCount

                  if (message.senderAddress === userAddress) {
                    balance += expenseAmount - splitAmount
                  }
                  
                  if (message.participants.includes(userAddress) && message.senderAddress !== userAddress) {
                    balance -= splitAmount
                  }
                }
              }
            })

            console.log(`💰 Group balance calculated for ${group.name}:`, {
              groupId: group.id,
              totalMessages: groupMessages.length,
              unsettledExpenses: groupMessages.filter((m: any) => m.type === 'expense' && !m.isSettled).length,
              calculatedBalance: balance,
              userAddress
            })
            
            balances[group.id] = balance
          }
        } catch (error) {
          console.error(`Failed to calculate balance for group ${group.id}:`, error)
          balances[group.id] = 0
        }
      }

      setGroupBalances(balances)
    }

    calculateGroupBalances()
  }, [filteredGroups, user?.wallet?.address, authenticated])

  // Filter groups based on search query
  useEffect(() => {
    const performSearch = async () => {
      if (!searchQuery.trim()) {
        setFilteredGroups(groups)
        setIsSearching(false)
        return
      }

      setIsSearching(true)

      try {
        // First, filter user's own groups
        const localFiltered = groups.filter(group => 
          group.name.toLowerCase().includes(searchQuery.toLowerCase())
        )

        // Then, search all groups globally
        const globalResults = await searchAllGroups(searchQuery)
        
        // Combine results, removing duplicates (prioritize user's groups)
        const userGroupIds = new Set(groups.map(g => g.id))
        const uniqueGlobalResults = globalResults.filter(g => !userGroupIds.has(g.id))
        
        setFilteredGroups([...localFiltered, ...uniqueGlobalResults])
      } catch (error) {
        console.error('Search error:', error)
        // Fallback to local search only
        const localFiltered = groups.filter(group => 
          group.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        setFilteredGroups(localFiltered)
      } finally {
        setIsSearching(false)
      }
    }

    const debounceTimer = setTimeout(performSearch, 300)
    return () => clearTimeout(debounceTimer)
  }, [groups, searchQuery, searchAllGroups])

  // Function to handle group selection with URL update
  const handleGroupSelect = (groupId: string) => {
    setSelectedGroup(groupId)
    const params = new URLSearchParams(searchParams.toString())
    params.set('group', groupId)
    router.push(`/app?${params.toString()}`)
  }

  const sendMessage = async (content: string) => {
    if (!selectedGroup || !content.trim() || !user?.wallet?.address) return

    // Create optimistic message
    const optimisticMessage = {
      id: `temp-${Date.now()}`, // Temporary ID
      senderAddress: user.wallet.address,
      senderName: userName || 'You',
      type: 'message' as const,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    }

    // Add optimistic message immediately
    setMessages(prev => [...prev, optimisticMessage])

    try {
      const { createMessage } = await import('@/lib/actions')
      const result = await createMessage({
        groupId: selectedGroup,
        senderAddress: user.wallet.address,
        senderName: userName || 'You',
        type: 'message',
        content: content.trim(),
      })

      if (result.success && result.message) {
        // Transform and replace optimistic message with real message from server
        const transformedMessage = {
          id: result.message.id,
          senderAddress: result.message.senderAddress,
          senderName: result.message.senderName,
          type: result.message.type as 'message' | 'expense',
          content: result.message.content || '',
          amount: result.message.amount ? result.message.amount.toString() : undefined,
          participants: result.message.participants || [],
          createdAt: result.message.createdAt.toISOString(),
          isSabotaged: result.message.isSabotaged || false,
          sabotageTarget: result.message.sabotageTarget || undefined,
          isSettled: result.message.isSettled || false,
          txHash: result.message.txHash || undefined,
          sabotageVotes: []
        }
        
        setMessages(prev => 
          prev.map(msg => 
            msg.id === optimisticMessage.id ? transformedMessage : msg
          )
        )
      } else {
        // Remove optimistic message on failure
        setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id))
        console.error('Failed to send message:', result.error)
        toast.error(result.error || 'Failed to send message')
      }
    } catch (error) {
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id))
      console.error('Error sending message:', error)
      toast.error('Failed to send message')
    }
  }

  const handleSabotageVote = async (messageId: string) => {
    if (!user?.wallet?.address) return
    
    const message = messages.find(m => m.id === messageId)
    if (!message || message.type !== 'expense') return
    
    // Prevent sabotage on settled expenses
    if (message.isSettled) {
      toast.error("Can't sabotage a settled expense!")
      return
    }
    
    // Prevent expense creator from sabotaging their own expense
    if (message.senderAddress === user.wallet.address) {
      toast.error("You can't sabotage your own expense!")
      return
    }
    
    const userAddress = user.wallet.address
    
    try {
      // Check if user has already voted
      const { checkUserVoted, addSabotageVote, getSabotageVotes, processSabotage } = await import('@/lib/actions')
      const voteCheckResult = await checkUserVoted(messageId, userAddress)
      
      if (!voteCheckResult.success) {
        toast.error('Failed to check vote status')
        return
      }
      
      const hasVoted = voteCheckResult.hasVoted
      
      if (hasVoted) {
        toast.info('You have already voted for sabotage on this expense')
        return
      }
      
      // Add the vote to database
      const voteResult = await addSabotageVote({
        messageId,
        voterAddress: userAddress
      })
      
      if (!voteResult.success) {
        toast.error(voteResult.error || 'Failed to add sabotage vote')
        return
      }
      
      // Get updated vote count
      const votesResult = await getSabotageVotes(messageId)
      if (!votesResult.success) {
        toast.error('Failed to get vote count')
        return
      }
      
      const currentVoteCount = votesResult.votes?.length || 0
      const totalParticipants = message.participants?.length || 0
      const eligibleVoters = totalParticipants - 1 // Exclude expense creator
      const requiredVotes = Math.max(1, Math.ceil(eligibleVoters * 0.67)) // 67% of non-creators
      
      console.log('🗳️ Sabotage vote added:', {
        messageId,
        userAddress,
        currentVotes: currentVoteCount,
        requiredVotes,
        participants: message.participants
      })
      
      // Check if sabotage threshold is reached
      if (currentVoteCount >= requiredVotes && !message.isSabotaged) {
        // Randomly select someone to pay everything
        const participants = message.participants || []
        const randomIndex = Math.floor(Math.random() * participants.length)
        const sabotageTarget = participants[randomIndex]
        
        console.log('🎯 Sabotage threshold reached!', {
          votes: currentVoteCount,
          required: requiredVotes,
          target: sabotageTarget,
          totalAmount: message.amount
        })
        
        // Process the sabotage
        const sabotageResult = await processSabotage({
          messageId,
          participantAddresses: participants,
          sabotageTarget
        })
        
        if (sabotageResult.success) {
          toast.success(`Sabotage successful! ${sabotageTarget.slice(0, 6)}... will pay the full amount`, {
            description: `${currentVoteCount}/${requiredVotes} votes reached`
          })
          
          // Refresh messages to update debt calculations immediately
          if (selectedGroup) {
            try {
              const { getTransformedGroupMessages } = await import('@/lib/actions/helpers')
              const result = await getTransformedGroupMessages(selectedGroup)
              if (result.success) {
                setMessages(result.messages)
                console.log('✅ Messages refreshed after successful sabotage - debt should update')
              }
            } catch (error) {
              console.error('Failed to refresh messages after sabotage:', error)
            }
          }
        } else {
          toast.error('Failed to process sabotage')
        }
      } else {
        toast.success(`Vote added! (${currentVoteCount}/${requiredVotes})`, {
          description: `${requiredVotes - currentVoteCount} more votes needed for sabotage`
        })
      }
      
      // Refresh messages to show updated sabotage vote counts
      if (selectedGroup) {
        try {
          const { getTransformedGroupMessages } = await import('@/lib/actions/helpers')
          const result = await getTransformedGroupMessages(selectedGroup)
          if (result.success) {
            setMessages(result.messages)
            console.log('✅ Messages refreshed after sabotage vote')
          }
        } catch (error) {
          console.error('Failed to refresh messages after sabotage vote:', error)
        }
      }
      
    } catch (error) {
      console.error('Error handling sabotage vote:', error)
      toast.error('Failed to process sabotage vote')
    }
  }

  // Handle settling individual expense
  const handleSettleExpense = async (expenseId: string, amount: number, recipientAddress?: string) => {
    console.log('🔍 Payment Debug Info:', {
      userAddress: user?.wallet?.address,
      selectedGroup,
      primaryWallet: primaryWallet ? {
        address: primaryWallet.address,
        type: primaryWallet.walletClientType,
        connector: primaryWallet.connectorType
      } : null,
      wallets: wallets.map(w => ({
        address: w.address,
        type: w.walletClientType,
        connector: w.connectorType
      })),
      expenseId,
      amount,
      recipientAddress
    })

    if (!user?.wallet?.address || !selectedGroup) {
      console.error('❌ Missing user address or selected group')
      toast.error('Please connect your wallet and select a group')
      return
    }

    // Try smart wallet client first (for paymaster), then fallback to regular wallets
    let walletToUse = smartWalletClient || primaryWallet
    
    if (!walletToUse) {
      console.error('❌ No wallet available for transactions')
      toast.error('No wallet available. Please connect your wallet.')
      return
    }

    const isUsingSmartClient = !!smartWalletClient
    const actualTxAddress = smartWalletClient?.account?.address || (walletToUse as any)?.address
    
    console.log('✅ Using wallet for payment:', {
      isSmartWalletClient: isUsingSmartClient,
      displayAddress: (walletToUse as any)?.address || 'smart_client',
      actualTxAddress: actualTxAddress,
      addressMatch: (walletToUse as any)?.address === actualTxAddress,
      walletType: (walletToUse as any)?.walletClientType || 'smart_client',
      connector: (walletToUse as any)?.connectorType || 'smart_wallet',
      methods: Object.getOwnPropertyNames(walletToUse).filter(prop => typeof (walletToUse as any)[prop] === 'function')
    })
    
    // Check if addresses are different and warn user
    if ((walletToUse as any)?.address && actualTxAddress && (walletToUse as any).address !== actualTxAddress) {
      console.warn('⚠️ WALLET ADDRESS MISMATCH:', {
        displayWallet: (walletToUse as any).address,
        transactionWallet: actualTxAddress,
        message: 'The wallet shown in UI is different from the one used for transactions!'
      })
      
      toast.warning('Wallet Address Mismatch', {
        description: `TX wallet: ${actualTxAddress?.slice(0, 10)}...${actualTxAddress?.slice(-8)}`,
        duration: 5000
      })
    }
    
    // For debt payments, extract recipient from expenseId
    let recipient = recipientAddress
    if (expenseId.startsWith('debt-')) {
      recipient = expenseId.replace('debt-', '')
    }
    
    if (!recipient) {
      toast.error('Recipient address not found')
      return
    }
    
    setIsSettling(true)
    try {
      console.log(`💰 Paying $${amount.toFixed(2)} to ${recipient}`)
      
      // Wallets already checked above
      
      // Send MNT payment using sponsored transaction
      // Get current MNT price from API
      const { getMntPriceUsd } = await import('@/lib/price-service')
      const mntPrice = await getMntPriceUsd()
      const mntAmount = BigInt(Math.round(amount * Math.pow(10, 18) / mntPrice)) // Convert USD to MNT wei
      
      console.log('💰 Payment details:', {
        usdAmount: amount,
        mntPrice: mntPrice,
        mntAmount: Number(mntAmount) / Math.pow(10, 18),
        recipient,
        actualTxAddress
      })
      
      // Check balance of the actual transaction wallet
      try {
        const response = await fetch(`https://rpc.sepolia.mantle.xyz`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'eth_getBalance',
            params: [actualTxAddress, 'latest'],
            id: 1
          })
        })
        
        const balanceData = await response.json()
        const balanceWei = BigInt(balanceData.result || '0')
        const balanceMnt = Number(balanceWei) / Math.pow(10, 18)
        const requiredMnt = Number(mntAmount) / Math.pow(10, 18)
        
        console.log('💳 Transaction wallet balance check:', {
          address: actualTxAddress,
          balanceMnt: balanceMnt.toFixed(6),
          requiredMnt: requiredMnt.toFixed(6),
          hasSufficientFunds: balanceMnt >= requiredMnt
        })
        
        if (balanceMnt < requiredMnt) {
          toast.error('Insufficient Balance in Transaction Wallet', {
            description: `Need ${requiredMnt.toFixed(4)} MNT, but TX wallet has ${balanceMnt.toFixed(4)} MNT`,
            duration: 8000
          })
          return
        }
      } catch (balanceError) {
        console.warn('⚠️ Could not check transaction wallet balance:', balanceError)
      }
      
      // Send transaction without misleading loading toast
      const txHash = await sendSponsoredTransaction(walletToUse, {
        to: recipient as `0x${string}`,
        value: mntAmount
      })
      
      console.log('✅ Payment successful:', txHash)
      
      // Update expense status in database FIRST
      let expenseUpdateSuccess = false
      try {
        const { settleExpense } = await import('@/lib/actions')
        const settleResult = await settleExpense(expenseId, txHash, user.wallet.address)
        
        if (settleResult.success) {
          expenseUpdateSuccess = true
          console.log('✅ Expense marked as settled in database')
        } else {
          console.error('Failed to update expense status:', settleResult.error)
        }
      } catch (error) {
        console.error('Failed to update expense status:', error)
      }
      
      // Show single success toast based on update result
      if (expenseUpdateSuccess) {
        toast.success('💰 Payment completed successfully!', {
          description: `Paid $${amount.toFixed(2)} • Expense settled`,
          duration: 4000
        })
      } else {
        toast.success('💰 Payment sent successfully!', {
          description: `${(Number(mntAmount) / Math.pow(10, 18)).toFixed(4)} MNT ≈ $${amount.toFixed(2)}`,
          duration: 4000
        })
        toast.warning('⚠️ Expense status update failed - please refresh', {
          duration: 6000
        })
      }
      
      // Refresh messages and debts to show updated status
      if (selectedGroup && expenseUpdateSuccess) {
        try {
          const { getTransformedGroupMessages } = await import('@/lib/actions/helpers')
          const result = await getTransformedGroupMessages(selectedGroup)
          if (result.success) {
            setMessages(result.messages)
            console.log('✅ Messages refreshed after successful payment')
          }
          
          // Also refresh group balances to update debt display
          const { getUserGroups } = await import('@/lib/actions/group-actions')
          const groupsResult = await getUserGroups(user.wallet.address)
          if (groupsResult.success && groupsResult.groups) {
            // Update the selected group's balance info
            const updatedGroup = groupsResult.groups.find(g => g.id === selectedGroup)
            if (updatedGroup) {
              console.log('✅ Group balances refreshed after payment')
            }
          }
        } catch (error) {
          console.error('Failed to refresh data after payment:', error)
        }
      }
      
    } catch (error) {
      console.error('Payment failed:', error)
      toast.error('Payment failed. Please try again.')
    } finally {
      setIsSettling(false)
    }
  }

  // Handle settling all expenses in the group
  const handleSettleAll = async () => {
    if (!user?.wallet?.address || !selectedGroup || userBalance >= 0) return
    
    let walletToUse = smartWalletClient || primaryWallet
    
    if (!walletToUse) {
      toast.error('No wallet available for transactions')
      return
    }
    
    const amountToSettle = Math.abs(userBalance)
    setIsSettling(true)
    
    try {
      console.log(`💰 Paying all debts: $${amountToSettle.toFixed(2)}`)
      
      // Send payments for each creditor using sponsored transactions
      console.log('💰 Sending payments for all debts')
      
      const mntPrice = 1.0 // Fixed MNT/USD rate
      let successfulPayments = 0
      let failedPayments = 0
      
      for (const [recipient, amount] of Object.entries(individualDebts)) {
        try {
          const mntAmount = BigInt(Math.round(amount * Math.pow(10, 18) / mntPrice))
          
          const txHash = await sendSponsoredTransaction(walletToUse, {
            to: recipient as `0x${string}`,
            value: mntAmount
          })
          
          console.log(`✅ Payment to ${recipient}: ${amount} USD - ${txHash}`)
          successfulPayments++
          
          // Small delay between transactions
          await new Promise(resolve => setTimeout(resolve, 1000))
        } catch (error) {
          console.error(`❌ Payment to ${recipient} failed:`, error)
          failedPayments++
        }
      }
      
      if (failedPayments === 0) {
        console.log('✅ All payments successful')
        toast.success(`All debts paid successfully! ($${amountToSettle.toFixed(2)})`, {
          description: `${successfulPayments} payments completed`
        })
      } else if (successfulPayments > 0) {
        console.log(`⚠️ Partial success: ${successfulPayments}/${successfulPayments + failedPayments}`)
        toast.success(`${successfulPayments} of ${successfulPayments + failedPayments} payments completed`, {
          description: 'Some payments may have failed'
        })
      } else {
        console.log('❌ All payments failed')
        toast.error('All payments failed. Please try again.')
      }
      
      // Refresh messages to recalculate balances
      if (selectedGroup) {
        try {
          const { getTransformedGroupMessages } = await import('@/lib/actions/helpers')
          const result = await getTransformedGroupMessages(selectedGroup)
          if (result.success) {
            setMessages(result.messages)
          }
        } catch (error) {
          console.error('Failed to refresh messages:', error)
        }
      }
      
    } catch (error) {
      console.error('Payment failed:', error)
      toast.error('Payment failed. Please try again.')
    } finally {
      setIsSettling(false)
    }
  }

  // Show loading state while mounting or Privy is initializing
  if (!mounted || !ready) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-gradient-to-r from-white/20 to-white/5 rounded-2xl flex items-center justify-center mx-auto">
              <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            </div>
            <h1 className="text-2xl font-medium text-white">
              Initializing...
            </h1>
            <p className="text-white/60 text-sm leading-relaxed">
              Setting up your wallet connection
            </p>
        </div>
        </div>
      </div>
    )
  }

  // If not authenticated, show wallet connection UI
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-gradient-to-r from-white/20 to-white/5 rounded-2xl flex items-center justify-center mx-auto">
              <div className="text-2xl">💰</div>
            </div>
            <h1 className="text-2xl font-medium text-white">
              Blockchain Debt Settlement Mechanism
            </h1>
            <p className="text-white/60 text-sm leading-relaxed">
              Gasless expense tracking and settlement with your friends
            </p>
          </div>
          <WalletModal />
        </div>
      </div>
    )
  }

  // Show name prompt if user hasn't set their name (only after everything is loaded)
  if (mounted && ready && authenticated && !nameLoading && (!hasName || showNameEdit)) {
    return (
        <NamePrompt 
          isEditing={showNameEdit}
          isExternalLoading={isSavingProfile}
          onSaveName={(name) => {
          if (ready) {
              saveName(name)
              setShowNameEdit(false)
            }
          }}
          onSaveProfile={async (name, emoji) => {
          if (ready) {
              setIsSavingProfile(true)
              try {
                await saveProfile(name, emoji)
                setShowNameEdit(false)
              } catch (error) {
                console.error('Failed to save profile:', error)
              } finally {
                setIsSavingProfile(false)
              }
            }
          }}
        />
    )
  }

    return (
    <div className="h-screen bg-black flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 bg-black border-r border-white/10 flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Your Groups</h2>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="text-sm px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              + New
            </button>
        </div>
              
              {/* Search Bar */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  {isSearching ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white/40 rounded-full animate-spin"></div>
                  ) : (
                    <svg className="h-4 w-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
        </div>
                <input
                  type="text"
                  placeholder="Search all groups..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent text-sm"
                />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-2">
          {groups.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-white/60 text-sm">No groups yet</div>
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-white/60 text-sm">No groups found</div>
            </div>
          ) : (
            filteredGroups.map((group) => {
              const balanceInUsd = groupBalances[group.id] || 0 // Use calculated balance
              const isSelected = selectedGroup === group.id
              
              return (
                <button
                  key={group.id}
                  onClick={() => handleGroupSelect(group.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    isSelected 
                      ? 'bg-white/10 border border-white/20' 
                      : 'bg-white/5 hover:bg-white/8 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-white truncate">{group.name}</div>
                    <div className="text-xs text-white/60">{group.memberCount} members</div>
                  </div>
                  {balanceInUsd !== 0 && (
                    <div className="flex justify-end">
                      <div className={`text-xs ${
                        balanceInUsd > 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {balanceInUsd > 0 ? '+' : ''}{formatUsd(balanceInUsd)}
                      </div>
                    </div>
                  )}
                </button>
              )
            })
          )}
          </div>
      </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-h-0">
          {selectedGroup ? (
            <>
              {/* Group Header */}
              <div className="p-4 border-b border-white/10 flex-shrink-0">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-white">
                      {filteredGroups.find(g => g.id === selectedGroup)?.name || 'Group'}
                    </h1>
                    <div className="text-sm text-white/60">
                      {groupMembers.length || 1} members
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      {userBalance > 0 ? (
                        <div className="text-sm font-medium text-green-400">
                          You are owed ${userBalance.toFixed(2)}
                        </div>
                      ) : userBalance < 0 ? (
                        <button
                          onClick={() => setShowDebtModal(true)}
                          className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                        >
                          You owe ${Math.abs(userBalance).toFixed(2)}
                        </button>
                      ) : (
                        <div className="text-sm font-medium text-white/60">
                          You are settled up
                        </div>
                      )}
                      {/* Show Pay All button if user owes money */}
                      {userBalance < 0 && (
                        <button
                          onClick={handleSettleAll}
                          disabled={isSettling}
                          className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                          {isSettling ? 'Paying...' : `Pay All ($${Math.abs(userBalance).toFixed(2)})`}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">

        <WalletModal />
                  </div>
                </div>
              </div>


              {/* Chat Messages */}
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4">
                {loadingMessages ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center space-y-4 max-w-sm">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                        <svg className="w-8 h-8 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-medium text-white">No messages yet</h3>
                        <p className="text-sm text-white/60 leading-relaxed">
                          Start the conversation! Share updates, split expenses, or just say hello to your group.
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs text-white/40">
                        <span>💬</span>
                        <span>Send a message</span>
                        <span>•</span>
                        <span>💰</span>
                        <span>Split an expense</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {                  messages.map((message) => {
                    const isCurrentUser = message.senderAddress === user?.wallet?.address
                    const isOptimistic = message.id.startsWith('temp-')
                    const messageTime = new Date(message.createdAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })

                                        if (message.type === 'expense') {
                      // Expense message
                      const senderProfile = userProfiles[message.senderAddress]
                      const displayName = isCurrentUser 
                        ? (userName || 'You')
                        : (senderProfile?.name || message.senderName)
                    
                    if (isCurrentUser) {
                      // Your expense - aligned right
                      return (
                        <div key={message.id} className="flex items-start gap-3 justify-end">
                          <div className="flex-1 flex flex-col items-end">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs text-white/50">{messageTime}</span>
                            </div>
                            <div className="border border-white/20 rounded-lg p-6 max-w-6xl">
                              <div className="flex items-center justify-between gap-6 mb-4">
                                <div className="flex items-center gap-3">
                                  <span className="text-white font-medium text-lg">{message.content}</span>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div className={`text-xl font-bold ${message.isSabotaged ? 'text-red-400' : 'text-white'}`}>
                                    ${(() => {
                                      const totalAmount = message.amount ? (parseInt(message.amount) / 100) : 0
                                      
                                      if (message.isSabotaged) {
                                        // Show sabotaged amounts
                                        if (message.sabotageTarget === user?.wallet?.address) {
                                          return totalAmount.toFixed(2) // Target pays everything
                                        } else if (isCurrentUser) {
                                          return '0.00' // Creator gets paid everything
                                        } else {
                                          return '0.00' // Others pay nothing
                                        }
                                      } else {
                                        // Normal split amounts
                                        if (isCurrentUser) {
                                          return totalAmount.toFixed(2) // Creator paid total
                                        } else {
                                          const splitAmount = message.participants?.length 
                                            ? totalAmount / message.participants.length 
                                            : 0
                                          return splitAmount.toFixed(2) // Others pay split
                                        }
                                      }
                                    })()}
                                  </div>

                                </div>
                              </div>
                              <div className={`text-sm mb-4 ${message.isSabotaged ? 'text-red-300' : 'text-white/60'}`}>
                                {message.isSabotaged 
                                  ? `Sabotaged! ${userProfiles[message.sabotageTarget || '']?.name || message.sabotageTarget?.slice(0, 6) + '...' || 'Someone'} pays everything`
                                  : `Split between ${message.participants?.length || 0} people`
                                }
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-xs text-white/60">
                                  {message.isSettled ? 'Settled' : 'Pending settlement'}
                                </span>
                                <div className="flex gap-2 flex-shrink-0">
                                  {/* Show settle button if current user owes money for this expense and it's not settled */}
                                  {!message.isSettled && 
                                   message.senderAddress !== user?.wallet?.address && 
                                   message.participants?.includes(user?.wallet?.address || '') && (
                                    <button 
                                      onClick={() => {
                                        const totalAmount = message.amount ? parseInt(message.amount) / 100 : 0
                                        
                                        // Calculate amount to pay based on sabotage status
                                        const amountToPay = message.isSabotaged && message.sabotageTarget === user?.wallet?.address
                                          ? totalAmount  // If sabotaged and current user is the target, they pay everything
                                          : message.participants?.length 
                                            ? totalAmount / message.participants.length  // Otherwise, pay the split amount
                                            : totalAmount
                                        console.log('💰 Pay button clicked:', {
                                          messageAmount: message.amount,
                                          totalAmount,
                                          participants: message.participants?.length,
                                          isSabotaged: message.isSabotaged,
                                          sabotageTarget: message.sabotageTarget,
                                          isUserTarget: message.sabotageTarget === user?.wallet?.address,
                                          amountToPay,
                                          calculation: message.isSabotaged && message.sabotageTarget === user?.wallet?.address 
                                            ? `Sabotaged: User pays full $${totalAmount}`
                                            : `Split: $${totalAmount} / ${message.participants?.length} = $${amountToPay}`,
                                          expectedMNT: `$${amountToPay} ÷ $1.00 = ${amountToPay / 1.0} MNT`
                                        })
                                        handleSettleExpense(message.id, amountToPay, message.senderAddress)
                                      }}
                                      disabled={isSettling}
                                      className="text-xs px-2 py-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded transition-colors disabled:opacity-50"
                                    >
                                      {isSettling ? 'Paying...' : `Pay $${
                                        (() => {
                                          if (!message.amount) return '0.00'
                                          const totalAmount = parseInt(message.amount) / 100
                                          
                                          // If sabotaged and current user is the target, they pay everything
                                          if (message.isSabotaged && message.sabotageTarget === user?.wallet?.address) {
                                            return totalAmount.toFixed(2)
                                          }
                                          
                                          // Otherwise, pay the split amount
                                          const splitAmount = message.participants?.length 
                                            ? totalAmount / message.participants.length
                                            : totalAmount
                                          return splitAmount.toFixed(2)
                                        })()
                                      }`}
                                    </button>
                                  )}
                                  {/* Only show sabotage button if current user is not the expense creator and expense is not settled */}
                                  {message.senderAddress !== user?.wallet?.address && !message.isSettled && (
                                    <button 
                                      onClick={() => handleSabotageVote(message.id)}
                                      className={`text-xs px-3 py-1 rounded transition-colors font-medium ${
                                        message.isSabotaged 
                                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                                          : message.sabotageVotes?.includes(user?.wallet?.address || '') 
                                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                                          : 'bg-white/10 text-white/80 border border-white/20 hover:bg-red-500/10 hover:text-red-400'
                                      }`}
                                    >
                                      {message.isSabotaged 
                                        ? 'SABOTAGED' 
                                        : (() => {
                                            // Calculate sabotage threshold: exclude creator, need 2/3 of remaining participants
                                            const totalParticipants = message.participants?.length || 0
                                            const eligibleVoters = totalParticipants - 1 // Exclude expense creator
                                            const threshold = Math.max(1, Math.ceil(eligibleVoters * 0.67)) // At least 67% of non-creators
                                            return `Sabotage (${message.sabotageVotes?.length || 0}/${threshold})`
                                          })()
                                      }
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl">{userEmoji || '😎'}</span>
                          </div>
                        </div>
                      )
                    } else {
                      // Other user's expense - aligned left
                      return (
                        <div key={message.id} className="flex items-start gap-3">
                          <div className="flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl">{senderProfile?.emoji || '😎'}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-white">{displayName}</span>
                              <span className="text-xs text-white/50">{messageTime}</span>
                            </div>
                            <div className="bg-white/5 rounded-lg p-6 max-w-4xl border border-white/20">
                              <div className="flex items-center justify-between gap-6 mb-4">
                                <div className="flex items-center gap-3">
                                  <span className="text-lg">💰</span>
                                  <span className="text-white font-medium text-lg">{message.content}</span>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div className={`text-xl font-bold ${message.isSabotaged ? 'text-red-400' : 'text-white'}`}>
                                    ${(() => {
                                      const totalAmount = message.amount ? (parseInt(message.amount) / 100) : 0
                                      
                                      if (message.isSabotaged) {
                                        // Show sabotaged amounts
                                        if (message.sabotageTarget === user?.wallet?.address) {
                                          return totalAmount.toFixed(2) // Target pays everything
                                        } else if (isCurrentUser) {
                                          return '0.00' // Creator gets paid everything
                                        } else {
                                          return '0.00' // Others pay nothing
                                        }
                                      } else {
                                        // Normal split amounts
                                        if (isCurrentUser) {
                                          return totalAmount.toFixed(2) // Creator paid total
                                        } else {
                                          const splitAmount = message.participants?.length 
                                            ? totalAmount / message.participants.length 
                                            : 0
                                          return splitAmount.toFixed(2) // Others pay split
                                        }
                                      }
                                    })()}
                                  </div>

                                </div>
                              </div>
                              <div className={`text-sm mb-4 ${message.isSabotaged ? 'text-red-300' : 'text-white/60'}`}>
                                {message.isSabotaged 
                                  ? `Sabotaged! ${userProfiles[message.sabotageTarget || '']?.name || message.sabotageTarget?.slice(0, 6) + '...' || 'Someone'} pays everything`
                                  : `Split between ${message.participants?.length || 0} people`
                                }
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-xs text-white/60">
                                  {message.isSettled ? 'Settled' : 'Pending settlement'}
                                </span>
                                <div className="flex gap-2 flex-shrink-0">
                                  {/* Show settle button if current user owes money for this expense and it's not settled */}
                                  {!message.isSettled && 
                                   message.senderAddress !== user?.wallet?.address && 
                                   message.participants?.includes(user?.wallet?.address || '') && (
                                    <button 
                                      onClick={() => {
                                        const totalAmount = message.amount ? parseInt(message.amount) / 100 : 0
                                        
                                        // Calculate amount to pay based on sabotage status
                                        const amountToPay = message.isSabotaged && message.sabotageTarget === user?.wallet?.address
                                          ? totalAmount  // If sabotaged and current user is the target, they pay everything
                                          : message.participants?.length 
                                            ? totalAmount / message.participants.length  // Otherwise, pay the split amount
                                            : totalAmount
                                        console.log('💰 Pay button clicked:', {
                                          messageAmount: message.amount,
                                          totalAmount,
                                          participants: message.participants?.length,
                                          isSabotaged: message.isSabotaged,
                                          sabotageTarget: message.sabotageTarget,
                                          isUserTarget: message.sabotageTarget === user?.wallet?.address,
                                          amountToPay,
                                          calculation: message.isSabotaged && message.sabotageTarget === user?.wallet?.address 
                                            ? `Sabotaged: User pays full $${totalAmount}`
                                            : `Split: $${totalAmount} / ${message.participants?.length} = $${amountToPay}`,
                                          expectedMNT: `$${amountToPay} ÷ $1.00 = ${amountToPay / 1.0} MNT`
                                        })
                                        handleSettleExpense(message.id, amountToPay, message.senderAddress)
                                      }}
                                      disabled={isSettling}
                                      className="text-xs px-2 py-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded transition-colors disabled:opacity-50"
                                    >
                                      {isSettling ? 'Paying...' : `Pay $${
                                        (() => {
                                          if (!message.amount) return '0.00'
                                          const totalAmount = parseInt(message.amount) / 100
                                          
                                          // If sabotaged and current user is the target, they pay everything
                                          if (message.isSabotaged && message.sabotageTarget === user?.wallet?.address) {
                                            return totalAmount.toFixed(2)
                                          }
                                          
                                          // Otherwise, pay the split amount
                                          const splitAmount = message.participants?.length 
                                            ? totalAmount / message.participants.length
                                            : totalAmount
                                          return splitAmount.toFixed(2)
                                        })()
                                      }`}
                                    </button>
                                  )}
                                  {/* Only show sabotage button if current user is not the expense creator and expense is not settled */}
                                  {message.senderAddress !== user?.wallet?.address && !message.isSettled && (
                                    <button 
                                      onClick={() => handleSabotageVote(message.id)}
                                      className={`text-xs px-3 py-1 rounded transition-colors font-medium ${
                                        message.isSabotaged 
                                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                                          : message.sabotageVotes?.includes(user?.wallet?.address || '') 
                                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                                          : 'bg-white/10 text-white/80 border border-white/20 hover:bg-red-500/10 hover:text-red-400'
                                      }`}
                                    >
                                      {message.isSabotaged 
                                        ? 'SABOTAGED' 
                                        : (() => {
                                            // Calculate sabotage threshold: exclude creator, need 2/3 of remaining participants
                                            const totalParticipants = message.participants?.length || 0
                                            const eligibleVoters = totalParticipants - 1 // Exclude expense creator
                                            const threshold = Math.max(1, Math.ceil(eligibleVoters * 0.67)) // At least 67% of non-creators
                                            return `Sabotage (${message.sabotageVotes?.length || 0}/${threshold})`
                                          })()
                                      }
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    }
                    } else {
                      // Regular message
                      if (isCurrentUser) {
                                                // Your message - aligned right
                        return (
                          <div key={message.id} className={`flex items-start gap-3 justify-end ${isOptimistic ? 'opacity-70' : ''}`}>
                            <div className="flex-1 flex flex-col items-end">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs text-white/50">{messageTime}</span>
                                {isOptimistic && (
                                  <div className="w-3 h-3 border border-white/30 border-t-white/60 rounded-full animate-spin"></div>
                                )}
                            </div>
                              <div className="bg-white/10 rounded-lg p-3 max-w-md">
                                <p className="text-white text-sm">{message.content}</p>
                              </div>
                                </div>
                            <div className="flex items-center justify-center flex-shrink-0">
                              <span className="text-2xl">{userEmoji || '😎'}</span>
                            </div>
                          </div>
                        )
                      } else {
                                                // Other user's message - aligned left
                        const senderProfile = userProfiles[message.senderAddress]
                        return (
                          <div key={message.id} className="flex items-start gap-3">
                            <div className="flex items-center justify-center flex-shrink-0">
                              <span className="text-2xl">
                                {senderProfile?.emoji || '👤'}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-white">
                                  {senderProfile?.name || message.senderName}
                                </span>
                                <span className="text-xs text-white/50">{messageTime}</span>
                              </div>
                              <div className="bg-white/5 rounded-lg p-3 max-w-md">
                                <p className="text-white text-sm">{message.content}</p>
                          </div>
                        </div>
                      </div>
                    )
                      }
                    }
                    })}
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Type a message..."
                      className="w-full bg-white/5 border border-white/10 rounded-full px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/30"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && messageInput.trim()) {
                          sendMessage(messageInput)
                          setMessageInput('')
                        }
                      }}
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (messageInput.trim()) {
                        sendMessage(messageInput)
                        setMessageInput('')
                      }
                    }}
                    disabled={!messageInput.trim()}
                    className="w-10 h-10 bg-white/20 hover:bg-white/30 disabled:bg-white/10 rounded-full flex items-center justify-center transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                  </button>
                  <button 
                    onClick={() => setShowAddExpense(true)}
                    className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                    title="Split expense"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14m7-7H5" />
                    </svg>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Welcome Screen */}
              <div className="p-4 border-b border-white/10 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-xl font-semibold text-white">Welcome</h1>
                    <div className="text-sm text-white/60">Select a group to get started</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <WalletModal />
                  </div>
                </div>
              </div>
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-white/60">
                Select a group to view expenses
              </div>
            </div>
            </>
          )}
      </div>
      
      <CreateGroupModal 
        open={showCreateGroup} 
        onOpenChange={setShowCreateGroup}
        onGroupCreated={refetchGroups}
      />
      
      <AddExpenseModal
        open={showAddExpense}
        onOpenChange={setShowAddExpense}
        groupName={filteredGroups.find(g => g.id === selectedGroup)?.name || 'Group'}
        groupId={selectedGroup || ''}
                members={groupMembers.map(member => ({ 
          walletAddress: member.wallet, 
          name: member.name, 
          isActive: member.isActive
        }))}
        onExpenseAdded={async () => {
          // Refresh messages to show the new expense
          if (selectedGroup) {
            try {
              const { getTransformedGroupMessages } = await import('@/lib/actions/helpers')
              const result = await getTransformedGroupMessages(selectedGroup)
              if (result.success) {
                setMessages(result.messages)
                
                // Recalculate balance for this group
                if (user?.wallet?.address) {
                  let balance = 0
                  const userAddress = user.wallet.address
                  
                  result.messages.forEach((message: any) => {
                    if (message.type === 'expense' && message.amount && message.participants) {
                      const expenseAmount = parseInt(message.amount) / 100 // Convert cents to dollars
                      const participantCount = message.participants.length
                      const splitAmount = expenseAmount / participantCount

                      if (message.senderAddress === userAddress) {
                        balance += expenseAmount - splitAmount
                      }
                      
                      if (message.participants.includes(userAddress) && message.senderAddress !== userAddress) {
                        balance -= splitAmount
                      }
                    }
                  })
                  
                  // Update group balances
                  setGroupBalances(prev => ({
                    ...prev,
                    [selectedGroup]: balance
                  }))
                }
              }
            } catch (error) {
              console.error('Failed to refresh messages:', error)
            }
          }
        }}
      />

      {/* Debt Breakdown Modal */}
      <DebtBreakdownModal
        open={showDebtModal}
        onOpenChange={setShowDebtModal}
        totalDebt={userBalance}
        individualDebts={individualDebts}
        userProfiles={userProfiles}
        onPayIndividual={(creditorAddress, amount) => {
          handleSettleExpense(`debt-${creditorAddress}`, amount)
          setShowDebtModal(false)
        }}
        onPayAll={() => {
          handleSettleAll()
          setShowDebtModal(false)
        }}
        isSettling={isSettling}
      />
    </div>
  )
}

export default function AppPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-gradient-to-r from-white/20 to-white/5 rounded-2xl flex items-center justify-center mx-auto">
              <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            </div>
            <h1 className="text-2xl font-medium text-white">
              Loading...
            </h1>
          </div>
        </div>
      </div>
    }>
      <AppPageContent />
    </Suspense>
  )
}
