"use client"

import { useState, useEffect } from "react";
import { usePrivy } from "@privy-io/react-auth";
import Avatar from "@/components/Avatar";
// Note: BDSMContract functionality moved to server actions
import { formatEther } from "viem";
import { formatUsd } from "@/lib/currency";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { SabotagePanel } from "@/components/SabotagePanel";
import { ArrowLeft, Plus, Target } from "lucide-react";
import Link from "next/link";

interface GroupMember {
  wallet: string;
  name: string;
  isActive: boolean;
}

interface Expense {
  id: bigint;
  paidBy: string;
  amount: bigint;
  description: string;
  timestamp: bigint;
  participants: string[];
  isSettled: boolean;
}

interface GroupDetail {
  id: string;
  name: string;
  creator: string;
  members: GroupMember[];
  expenses: Expense[];
  userBalance: bigint;
  totalExpenses: bigint;
  sabotageActive: boolean;
}

export default function GroupDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { authenticated, user } = usePrivy();
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showSabotage, setShowSabotage] = useState(false);
  const [groupId, setGroupId] = useState<string>('');

  useEffect(() => {
    params.then(resolvedParams => {
      setGroupId(resolvedParams.slug);
    });
  }, [params]);

  useEffect(() => {
    async function fetchGroupDetail() {
      if (!authenticated || !user?.wallet?.address || !groupId) {
        setLoading(false);
        return;
      }

      try {
        console.log('🔍 Fetching group detail for:', groupId);
        
        // Fetch group data using server actions (database only)
        const { getGroupData } = await import('@/lib/actions/helpers')
        const { getGroupById } = await import('@/lib/actions')
        
        const [groupResult, dataResult] = await Promise.all([
          getGroupById(groupId),
          getGroupData(groupId)
        ]);

        if (groupResult.success && groupResult.group) {
          setGroup({
            id: groupId,
            name: groupResult.group.name,
            creator: groupResult.group.createdBy,
            members: dataResult.members || [],
            expenses: [], // No blockchain expenses, using database messages instead
            userBalance: BigInt(0), // Balance calculated from database
            totalExpenses: BigInt(0), // Calculated from database
            sabotageActive: false // Managed in database
          });
        }

        if (groupResult.success && groupResult.group) {
          console.log('✅ Fetched group detail:', {
            name: groupResult.group.name,
            memberCount: dataResult.members?.length || 0,
            messageCount: dataResult.messages?.length || 0,
          });
        }
      } catch (error) {
        console.error('❌ Error fetching group detail:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchGroupDetail();
  }, [authenticated, user?.wallet?.address, groupId]);

  const refreshGroup = async () => {
    if (!authenticated || !user?.wallet?.address || !groupId) return;
    
    try {
      // Fetch group data using server actions (database only)
      const { getGroupData } = await import('@/lib/actions/helpers')
      const { getGroupById } = await import('@/lib/actions')
      
      const [groupResult, dataResult] = await Promise.all([
        getGroupById(groupId),
        getGroupData(groupId)
      ]);

      if (groupResult.success && groupResult.group) {
        setGroup({
          id: groupId,
          name: groupResult.group.name,
          creator: groupResult.group.createdBy,
          members: dataResult.members || [],
          expenses: [], // No blockchain expenses, using database messages instead
          userBalance: BigInt(0), // Balance calculated from database
          totalExpenses: BigInt(0), // Calculated from database
          sabotageActive: false // Managed in database
        });
      }
    } catch (error) {
      console.error('❌ Error refreshing group:', error);
    }
  };

  if (loading) {
    return (
      <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border border-white/40 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-white/60">Loading group...</span>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-white/60 mb-4">Group not found</p>
          <Link href="/groups" className="text-blue-400 hover:text-blue-300">
            ← Back to groups
          </Link>
        </div>
      </div>
    );
  }

  const balanceUSD = Math.abs(Number(formatEther(group.userBalance))) * 50;
  const balanceStatus = group.userBalance > 0 ? "You're owed" : group.userBalance < 0 ? "You owe" : "All settled";

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/groups" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{group.name}</h1>
          <p className="text-sm text-white/60">{group.members.length} members</p>
        </div>
        {group.sabotageActive && (
          <div className="px-3 py-1 bg-red-500/20 border border-red-500/40 rounded-full text-red-400 text-sm">
            Sabotage Active
          </div>
        )}
      </div>

      {/* User Balance */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white/60">Your balance</div>
            <div className="text-xl font-semibold">{formatUsd(balanceUSD)}</div>
            <div className="text-sm text-white/60">{balanceStatus}</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddExpense(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Expense
            </button>
            {!group.sabotageActive && group.totalExpenses > 0 && (
              <button
                onClick={() => setShowSabotage(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg transition-colors text-red-400"
              >
                <Target className="w-4 h-4" />
                Sabotage
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="space-y-3">
        <h2 className="text-lg font-medium">Members</h2>
        <div className="rounded-xl border border-white/10 divide-y divide-white/10 overflow-hidden">
          {group.members.map((member, index) => (
            <div key={index} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={member.name} address={member.wallet} size={48} />
                <div>
                  <div className="text-sm font-medium">{member.name}</div>
                  <div className="text-xs text-white/60">
                    {member.wallet.slice(0, 6)}...{member.wallet.slice(-4)}
                  </div>
                </div>
              </div>
              {member.wallet === group.creator && (
                <div className="px-2 py-1 bg-blue-500/20 border border-blue-500/40 rounded text-blue-400 text-xs">
                  Creator
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Expenses */}
      <div className="space-y-3">
        <h2 className="text-lg font-medium">Recent Expenses</h2>
        {group.expenses.length === 0 ? (
          <div className="text-center py-8 text-white/60">
            <p>No expenses yet</p>
            <button
              onClick={() => setShowAddExpense(true)}
              className="mt-2 text-blue-400 hover:text-blue-300"
            >
              Add the first expense
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 divide-y divide-white/10 overflow-hidden">
            {group.expenses.slice().reverse().map((expense) => {
              const paidByMember = group.members.find(m => m.wallet === expense.paidBy);
              const amountUSD = Number(formatEther(expense.amount)) * 50;
              return (
                <div key={`${expense.id}-${expense.timestamp}`} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar 
                        name={paidByMember?.name || 'Unknown'} 
                        address={expense.paidBy}
                        size={40} 
                      />
                      <div>
                        <div className="text-sm font-medium">{expense.description}</div>
                        <div className="text-xs text-white/60">
                          Paid by {paidByMember?.name || 'Unknown'} • {expense.participants.length} participants
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{formatUsd(amountUSD)}</div>
                      <div className="text-xs text-white/60">
                        {new Date(Number(expense.timestamp) * 1000).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sabotage Panel */}
      {showSabotage && (
        <SabotagePanel
          groupId={group.id}
          isActive={group.sabotageActive}
          onClose={() => setShowSabotage(false)}
          onUpdate={refreshGroup}
        />
      )}

      {/* Add Expense Modal */}
      <AddExpenseModal
        open={showAddExpense}
        onOpenChange={setShowAddExpense}
        groupId={group.id}
        members={group.members.map(member => ({ 
          walletAddress: member.wallet, 
          name: member.name, 
          isActive: member.isActive 
        }))}
        onExpenseAdded={refreshGroup}
      />
    </div>
  );
}