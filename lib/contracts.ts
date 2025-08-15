/**
 * Smart contract interaction library for BDSM
 * Provides typed interfaces for contract calls
 */

import { createPublicClient, http, parseEther, formatEther, type Address } from 'viem'
import { mantleSepolia } from './chains'

// Contract ABI - Full deployed contract ABI
export const BDSM_ABI = [
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			},
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "description",
				"type": "string"
			},
			{
				"internalType": "address[]",
				"name": "participants",
				"type": "address[]"
			}
		],
		"name": "addExpense",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			},
			{
				"internalType": "address[]",
				"name": "_members",
				"type": "address[]"
			},
			{
				"internalType": "string[]",
				"name": "_memberNames",
				"type": "string[]"
			}
		],
		"name": "createGroup",
		"outputs": [
			{
				"internalType": "bytes32",
				"name": "",
				"type": "bytes32"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			}
		],
		"name": "executeSabotage",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			}
		],
		"name": "initiateSabotage",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "renounceOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			},
			{
				"internalType": "address",
				"name": "to",
				"type": "address"
			}
		],
		"name": "settleDebt",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_emoji",
				"type": "string"
			}
		],
		"name": "setUserEmoji",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			}
		],
		"name": "setUserName",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_emoji",
				"type": "string"
			}
		],
		"name": "setUserProfile",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "newOwner",
				"type": "address"
			}
		],
		"name": "transferOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			}
		],
		"name": "voteForSabotage",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getAllGroups",
		"outputs": [
			{
				"internalType": "bytes32[]",
				"name": "",
				"type": "bytes32[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			}
		],
		"name": "getGroup",
		"outputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "address",
				"name": "creator",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "memberCount",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "expenseCount",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "totalExpenses",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "sabotageActive",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			}
		],
		"name": "getGroupExpenses",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "id",
						"type": "uint256"
					},
					{
						"internalType": "address",
						"name": "paidBy",
						"type": "address"
					},
					{
						"internalType": "uint256",
						"name": "amount",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "description",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "timestamp",
						"type": "uint256"
					},
					{
						"internalType": "address[]",
						"name": "participants",
						"type": "address[]"
					},
					{
						"internalType": "bool",
						"name": "isSettled",
						"type": "bool"
					}
				],
				"internalType": "struct BDSM.Expense[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			}
		],
		"name": "getGroupMembers",
		"outputs": [
			{
				"components": [
					{
						"internalType": "address",
						"name": "wallet",
						"type": "address"
					},
					{
						"internalType": "string",
						"name": "name",
						"type": "string"
					},
					{
						"internalType": "bool",
						"name": "isActive",
						"type": "bool"
					}
				],
				"internalType": "struct BDSM.Member[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			},
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getUserBalance",
		"outputs": [
			{
				"internalType": "int256",
				"name": "",
				"type": "int256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getUserEmoji",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getUserGroups",
		"outputs": [
			{
				"internalType": "bytes32[]",
				"name": "",
				"type": "bytes32[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getUserName",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getUserProfile",
		"outputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "emoji",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "groupId",
				"type": "bytes32"
			},
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "isGroupMember",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
] as const

// Contract address - DEPLOYED ON MANTLE SEPOLIA
export const BDSM_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_BDSM_CONTRACT_ADDRESS || '0xA045337CF8fAC61fce03d0185BB08fFa421db3C3') as Address

// Check if contract is deployed
export const isContractDeployed = () => {
  return BDSM_CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000'
}

// Type definitions
export interface GroupMember {
  wallet: Address
  name: string
  isActive: boolean
}

export interface GroupData {
  name: string
  creator: Address
  memberCount: bigint
  expenseCount: bigint
  totalExpenses: bigint
  sabotageActive: boolean
}

export interface CreateGroupParams {
  name: string
  members: Address[]
  memberNames: string[]
}

export interface AddExpenseParams {
  groupId: `0x${string}`
  amount: bigint
  description: string
  participants: Address[]
}

// Public client for reading
export const createBDSMPublicClient = () => createPublicClient({
  chain: mantleSepolia,
  transport: http()
})

// Contract interaction functions
export class BDSMContract {
  
  /**
   * Set user name
   */
  static async setUserName(
    walletClient: any,
    name: string
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'setUserName',
        args: [name],
        account: walletClient.account
      })
      
      return await walletClient.writeContract(request)
      
    } catch (error) {
      console.error('Error setting user name:', error)
      throw error
    }
  }
  
  /**
   * Get user name
   */
  static async getUserName(userAddress: Address): Promise<string> {
    try {
      // Check if contract is deployed
      if (!isContractDeployed()) {
        console.log('Contract not deployed yet, returning empty name')
        return ''
      }

      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getUserName',
        args: [userAddress]
      }) as string
      
      return result || ''
      
    } catch (error) {
      console.log('Contract not available yet (likely not deployed):', error instanceof Error ? error.message : error)
      return '' // Return empty string instead of throwing
    }
  }

  /**
   * Get user emoji
   */
  static async getUserEmoji(userAddress: Address): Promise<string> {
    try {
      if (!isContractDeployed()) {
        console.log('Contract not deployed yet, returning empty emoji')
        return ''
      }

      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getUserEmoji',
        args: [userAddress]
      }) as string
      
      return result || ''
      
    } catch (error) {
      console.log('Contract not available yet (likely not deployed):', error instanceof Error ? error.message : error)
      return ''
    }
  }

  /**
   * Get user profile (name and emoji)
   */
  static async getUserProfile(userAddress: Address): Promise<{ name: string; emoji: string }> {
    try {
      if (!isContractDeployed()) {
        console.log('Contract not deployed yet, returning empty profile')
        return { name: '', emoji: '' }
      }

      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getUserProfile',
        args: [userAddress]
      }) as [string, string]
      
      return {
        name: result[0] || '',
        emoji: result[1] || ''
      }
      
    } catch (error) {
      console.log('Contract not available yet (likely not deployed):', error instanceof Error ? error.message : error)
      return { name: '', emoji: '' }
    }
  }

  /**
   * Set user profile (name and emoji) - onboarding function
   */
  static async setUserProfile(
    walletClient: any,
    name: string,
    emoji: string
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'setUserProfile',
        args: [name, emoji],
        account: walletClient.account
      })
      
      const hash = await walletClient.writeContract(request)
      
      // Wait for transaction confirmation
      await publicClient.waitForTransactionReceipt({ 
        hash,
        timeout: 60_000,
        pollingInterval: 2_000
      })
      
      return hash
      
    } catch (error) {
      console.error('Error setting user profile:', error)
      throw error
    }
  }
  
  /**
   * Create a new group
   */
  static async createGroup(
    walletClient: any,
    params: CreateGroupParams
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'createGroup',
        args: [params.name, params.members, params.memberNames],
        account: walletClient.account
      })
      
      const hash = await walletClient.writeContract(request)
      
      // Wait for transaction confirmation
      const receipt = await publicClient.waitForTransactionReceipt({ hash })
      
      // Extract group ID from logs
      const log = receipt.logs.find(log => 
        log.topics[0] === '0x...' // GroupCreated event signature
      )
      
      return log?.topics[1] as `0x${string}` // Group ID
      
    } catch (error) {
      console.error('Error creating group:', error)
      throw error
    }
  }
  
  /**
   * Add expense to group
   */
  static async addExpense(
    walletClient: any,
    params: AddExpenseParams
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'addExpense',
        args: [params.groupId, params.amount, params.description, params.participants],
        account: walletClient.account
      })
      
      return await walletClient.writeContract(request)
      
    } catch (error) {
      console.error('Error adding expense:', error)
      throw error
    }
  }
  
  /**
   * Settle debt
   */
  static async settleDebt(
    walletClient: any,
    groupId: `0x${string}`,
    recipient: Address,
    amount: bigint
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'settleDebt',
        args: [groupId, recipient],
        value: amount,
        account: walletClient.account
      })
      
      return await walletClient.writeContract(request)
      
    } catch (error) {
      console.error('Error settling debt:', error)
      throw error
    }
  }
  
  /**
   * Initiate sabotage
   */
  static async initiateSabotage(
    walletClient: any,
    groupId: `0x${string}`
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'initiateSabotage',
        args: [groupId],
        account: walletClient.account
      })
      
      return await walletClient.writeContract(request)
      
    } catch (error) {
      console.error('Error initiating sabotage:', error)
      throw error
    }
  }
  
  /**
   * Vote for sabotage
   */
  static async voteForSabotage(
    walletClient: any,
    groupId: `0x${string}`
  ): Promise<`0x${string}`> {
    try {
      const publicClient = createBDSMPublicClient()
      const { request } = await publicClient.simulateContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'voteForSabotage',
        args: [groupId],
        account: walletClient.account
      })
      
      return await walletClient.writeContract(request)
      
    } catch (error) {
      console.error('Error voting for sabotage:', error)
      throw error
    }
  }
  
  /**
   * Get user's groups
   */
  static async getUserGroups(userAddress: Address): Promise<`0x${string}`[]> {
    try {
      if (!isContractDeployed()) {
        console.log('Contract not deployed yet, returning empty groups')
        return []
      }

      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getUserGroups',
        args: [userAddress]
      }) as `0x${string}`[]
      
      return result || []
      
    } catch (error) {
      console.log('Contract not available yet (likely not deployed):', error instanceof Error ? error.message : error)
      return []
    }
  }

  /**
   * Get group data
   */
  static async getGroup(groupId: `0x${string}`): Promise<GroupData> {
    try {
      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getGroup',
        args: [groupId]
      }) as [string, Address, bigint, bigint, bigint, boolean]
      
      return {
        name: result[0],
        creator: result[1],
        memberCount: result[2],
        expenseCount: result[3],
        totalExpenses: result[4],
        sabotageActive: result[5]
      }
      
    } catch (error) {
      console.error('Error getting group:', error)
      throw error
    }
  }

  /**
   * Get group members
   */
  static async getGroupMembers(groupId: `0x${string}`): Promise<GroupMember[]> {
    try {
      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getGroupMembers',
        args: [groupId]
      }) as GroupMember[]
      
      return result || []
      
    } catch (error) {
      console.error('Error getting group members:', error)
      throw error
    }
  }

  /**
   * Get group expenses
   */
  static async getGroupExpenses(groupId: `0x${string}`): Promise<any[]> {
    try {
      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getGroupExpenses',
        args: [groupId]
      }) as any[]
      
      return result || []
      
    } catch (error) {
      console.error('Error getting group expenses:', error)
      throw error
    }
  }

  /**
   * Get user balance in group
   */
  static async getUserBalance(groupId: `0x${string}`, userAddress: Address): Promise<bigint> {
    try {
      const publicClient = createBDSMPublicClient()
      const result = await publicClient.readContract({
        address: BDSM_CONTRACT_ADDRESS,
        abi: BDSM_ABI,
        functionName: 'getUserBalance',
        args: [groupId, userAddress]
      }) as bigint
      
      return result || BigInt(0)
      
    } catch (error) {
      console.error('Error getting user balance:', error)
      throw error
    }
  }
}

// Utility functions
export function formatBalance(balance: bigint): string {
  const formatted = formatEther(balance)
  return `${parseFloat(formatted).toFixed(4)} MNT`
}

export function parseAmount(amount: string): bigint {
  return parseEther(amount)
}
