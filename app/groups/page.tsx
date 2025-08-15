"use client"

import Link from "next/link";
import Avatar from "@/components/Avatar";
import { formatUsd } from "@/lib/currency";
import { usePrivy } from "@privy-io/react-auth";
import { useState, useEffect } from "react";
import { BDSMContract } from "@/lib/contracts";
import { formatEther } from "viem";

interface UserGroup {
  id: string;
  name: string;
  unsettled: number;
  members: string[];
  status: string;
  memberCount: number;
  totalExpenses: bigint;
  sabotageActive: boolean;
}

export default function GroupsPage() {
  const { authenticated, user } = usePrivy();
  const [groups, setGroups] = useState<UserGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserGroups() {
      if (!authenticated || !user?.wallet?.address) {
        setLoading(false);
        return;
      }

      try {
        console.log('🔍 Fetching user groups...');
        const groupIds = await BDSMContract.getUserGroups(user.wallet.address as `0x${string}`);
        console.log('📋 Group IDs:', groupIds);

        const groupsData = await Promise.all(
          groupIds.map(async (groupId) => {
            try {
              const [groupInfo, members, userBalance] = await Promise.all([
                BDSMContract.getGroup(groupId),
                BDSMContract.getGroupMembers(groupId),
                BDSMContract.getUserBalance(groupId, user.wallet!.address as `0x${string}`)
              ]);

              // Calculate unsettled amount for this user
              const unsettledMNT = Math.abs(Number(formatEther(userBalance)));
              const unsettledUSD = unsettledMNT * 50; // Rough MNT to USD conversion

              // Determine status
              let status = "All settled";
              if (groupInfo.sabotageActive) {
                status = "Active vote";
              } else if (userBalance !== BigInt(0)) {
                status = userBalance > 0 ? "You're owed" : "You owe";
              }

              return {
                id: groupId,
                name: groupInfo.name,
                unsettled: unsettledUSD,
                members: members.slice(0, 3).map(m => m.name || 'Unknown'),
                status,
                memberCount: Number(groupInfo.memberCount),
                totalExpenses: groupInfo.totalExpenses,
                sabotageActive: groupInfo.sabotageActive
              };
            } catch (error) {
              console.error(`Error fetching group ${groupId}:`, error);
              return null;
            }
          })
        );

        const validGroups = groupsData.filter(g => g !== null) as UserGroup[];
        setGroups(validGroups);
        console.log('✅ Fetched groups:', validGroups);
      } catch (error) {
        console.error('❌ Error fetching user groups:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserGroups();
  }, [authenticated, user?.wallet?.address]);

  if (loading) {
    return (
      <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Groups</h1>
          <Link href="/new" className="text-sm underline underline-offset-2">New split</Link>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border border-white/40 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-white/60">Loading your groups...</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Groups</h1>
        </div>
        <div className="text-center py-12">
          <p className="text-white/60 mb-4">Connect your wallet to see your groups</p>
        </div>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Groups</h1>
          <Link href="/new" className="text-sm underline underline-offset-2">New split</Link>
        </div>
        <div className="text-center py-12">
          <p className="text-white/60 mb-4">You're not part of any groups yet</p>
          <Link href="/new" className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
            <span>Create your first group</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-14 sm:pt-16 px-3 sm:px-3 pb-20 max-w-7xl mx-auto space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Groups</h1>
        <Link href="/new" className="text-sm underline underline-offset-2">New split</Link>
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
        {groups.map((g) => (
          <Link href={`/groups/${g.id}`} key={g.id} className="block p-4 active:bg-neutral-50 dark:active:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={g.name} emojiFallback="👥" size={56} />
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  <div className="text-xs opacity-70">
                    {g.members.length > 0 ? g.members.join(" • ") : `${g.memberCount} members`}
                    {g.sabotageActive && <span className="text-red-400"> • Sabotage active</span>}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-semibold">{formatUsd(g.unsettled)}</div>
                <div className="text-xs opacity-70">{g.status}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}


