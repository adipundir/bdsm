"use client"

import Link from "next/link";
import Avatar from "@/components/Avatar";
import { AvatarCircles } from "@/components/ui/avatar-circles";
import { formatUsd } from "@/lib/currency";
import { GaslessTransactionTest } from "@/components/GaslessTransactionTest";
import { useUserName } from "@/hooks/useUserName";
import { NamePrompt } from "@/components/NamePrompt";
import { CreateGroupModal } from "@/components/CreateGroupModal";

import { WalletConnect } from "@/components/WalletConnect";
import { usePrivy } from "@privy-io/react-auth";
import { useState } from "react";

export default function Home() {
  const { authenticated, user } = usePrivy()
  const { userName, isLoading, saveName, saveProfile, hasName } = useUserName()
  const [showNameEdit, setShowNameEdit] = useState(false)
  const [showCreateGroup, setShowCreateGroup] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  // If not authenticated, show wallet connection UI
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-gradient-to-r from-white/20 to-white/5 rounded-2xl flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
              </svg>
            </div>
            <h1 className="text-2xl font-medium text-white">
              Connect wallet
            </h1>
            <p className="text-white/60 text-sm leading-relaxed">
              Split expenses with friends.<br />All gasless, all on-chain.
            </p>
          </div>

          {/* Connect Button */}
          <div className="space-y-4">
            <WalletConnect />
            
            {/* Features */}
            <div className="flex items-center justify-center gap-6 pt-2">
              <div className="flex items-center gap-1.5 text-xs text-white/50">
                <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                <span>Gasless</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/50">
                <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                <span>On-chain</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/50">
                <div className="w-1 h-1 bg-purple-400 rounded-full"></div>
                <span>Secure</span>
              </div>
            </div>
          </div>


        </div>
      </div>
    )
  }
  const netPosition = 128.75; // Positive = receive money, Negative = owe money
  const homeGroups = [
    {
      name: "Goa Trip",
      unsettled: 842.4,
      avatars: [
        "https://avatars.githubusercontent.com/u/16860528",
        "https://avatars.githubusercontent.com/u/20110627",
        "https://avatars.githubusercontent.com/u/106103625",
      ],
    },
    {
      name: "Flat 302",
      unsettled: 68.12,
      avatars: [
        "https://avatars.githubusercontent.com/u/59228569",
        "https://avatars.githubusercontent.com/u/106103625",
      ],
    },
    {
      name: "Team Lunch",
      unsettled: 0,
      avatars: [
        "https://avatars.githubusercontent.com/u/20110627",
        "https://avatars.githubusercontent.com/u/59228569",
        "https://avatars.githubusercontent.com/u/16860528",
      ],
    },
    {
      name: "Weekend Ride",
      unsettled: 23.5,
      avatars: [
        "https://avatars.githubusercontent.com/u/106103625",
        "https://avatars.githubusercontent.com/u/20110627",
      ],
    },
    {
      name: "Family",
      unsettled: 154.9,
      avatars: [
        "https://avatars.githubusercontent.com/u/16860528",
        "https://avatars.githubusercontent.com/u/59228569",
      ],
    },
  ];

  return (
    <div className="pt-24 px-4 sm:px-6 pb-8 max-w-7xl mx-auto space-y-8 bg-black min-h-screen">
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-white">
                {isLoading ? 'Hey there!' : `Hey ${userName}!`}
              </h1>
              {hasName && (
                <button
                  onClick={() => setShowNameEdit(true)}
                  className="text-white/40 hover:text-white/60 transition-colors p-1"
                  title="Change name"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              )}
            </div>
            <span className="inline-flex items-center gap-2 text-sm rounded-full px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 backdrop-blur-sm">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              Gasless mode active
            </span>
          </div>
          <button 
            onClick={() => setShowCreateGroup(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black font-medium rounded-full hover:bg-white/90 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Create Group
          </button>
        </div>
        <div className="rounded-3xl p-6 bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="text-sm text-white/70 mb-2">Net position</div>
          <div className={`text-4xl font-bold tracking-tight mb-2 ${
            netPosition >= 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {formatUsd(Math.abs(netPosition))} {netPosition >= 0 ? 'to receive' : 'to pay'}
          </div>
          <div className="text-sm text-white/70">Across all groups</div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Top groups</h2>
          <Link href="/groups" className="text-sm text-white/70 hover:text-white transition-colors">See all →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {homeGroups.map((g, idx) => (
            <Link key={g.name} href={`/groups/${g.name.toLowerCase().replace(/\s+/g, '-')}`} className="group">
              <div className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/8 hover:border-white/20 transition-all duration-200 group-active:scale-[0.98]">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="text-lg font-semibold text-white group-hover:text-white/90">{g.name}</div>
                    <div className="text-sm text-white/60">{g.unsettled === 0 ? "All settled" : "Unsettled"}</div>
                  </div>
                  <AvatarCircles
                    avatarUrls={g.avatars}
                    numPeople={Math.max(0, 6 - g.avatars.length)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-xl font-bold text-white">{g.unsettled === 0 ? formatUsd(0) : formatUsd(g.unsettled)}</div>
                  {g.unsettled > 0 && (
                    <div className="text-xs px-2 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/20">
                      Pending
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Recent activity</h2>
          <Link href="/activity" className="text-sm text-white/70 hover:text-white transition-colors">View all →</Link>
        </div>
        <div className="space-y-3">
          {[
            { t: "You created a split", s: `${formatUsd(242.5)} • Dinner at Thalassa`, g: "Goa Trip", type: "create" },
            { t: "Rohit paid you", s: `${formatUsd(58)} • Flat 302`, g: "Flat 302", type: "payment" },
            { t: "Sabotage passed", s: "Random payer: 0x9f…12a 🎯", g: "Goa Trip", type: "sabotage" },
          ].map((i, idx) => (
            <div key={idx} className="rounded-2xl p-4 bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/8 transition-all duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    i.type === 'create' ? 'bg-blue-500/20 text-blue-400' :
                    i.type === 'payment' ? 'bg-green-500/20 text-green-400' :
                    'bg-orange-500/20 text-orange-400'
                  }`}>
                    {i.type === 'create' ? '⊕' : i.type === 'payment' ? '💰' : '🎯'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{i.t} <span className="text-white/60">• {i.g}</span></div>
                    <div className="text-sm text-white/60 mt-0.5">{i.s}</div>
                  </div>
                </div>
                <div className="text-xs text-white/50 bg-white/5 px-2 py-1 rounded-full">2h</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gasless Transaction Test */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-white">Gasless Transactions</h2>
        <GaslessTransactionTest />
      </section>

      {/* Name prompt modal - shows only if user hasn't set their name or wants to edit */}
      {!isLoading && (!hasName || showNameEdit) && (
        <NamePrompt 
          isEditing={showNameEdit}
          isExternalLoading={isSavingProfile}
          onSaveName={(name) => {
            saveName(name)
            setShowNameEdit(false)
          }}
          onSaveProfile={async (name, emoji) => {
            setIsSavingProfile(true)
            try {
              await saveProfile(name, emoji)
              setShowNameEdit(false)
            } catch (error) {
              console.error('Failed to save profile:', error)
            } finally {
              setIsSavingProfile(false)
            }
          }}
        />
      )}

      {/* Create group modal */}
      <CreateGroupModal 
        open={showCreateGroup}
        onOpenChange={setShowCreateGroup}
      />
    </div>
  );
}


