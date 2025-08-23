"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface DebtBreakdownModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  totalDebt: number
  individualDebts: Record<string, number>
  userProfiles: Record<string, { name: string; emoji: string }>
  onPayIndividual: (creditorAddress: string, amount: number) => void
  onPayAll: () => void
  isSettling: boolean
}

export function DebtBreakdownModal({
  open,
  onOpenChange,
  totalDebt,
  individualDebts,
  userProfiles,
  onPayIndividual,
  onPayAll,
  isSettling
}: DebtBreakdownModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-black border border-white/20 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">
            Debt Breakdown
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Total debt summary */}
          <div className="p-3 bg-white/5 rounded-lg border border-white/10">
            <div className="text-center">
              <div className="text-sm text-white/60 mb-1">Total you owe</div>
              <div className="text-xl font-semibold text-red-400">
                ${Math.abs(totalDebt).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Individual debts */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-white/80">You owe:</h3>
            {Object.entries(individualDebts).map(([creditorAddress, amount]) => {
              const creditorProfile = userProfiles[creditorAddress]
              const creditorName = creditorProfile?.name || 'Unknown'
              const creditorEmoji = creditorProfile?.emoji || '👤'
              
              return (
                <div key={creditorAddress} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{creditorEmoji}</span>
                    <div>
                      <div className="text-sm font-medium text-white">{creditorName}</div>
                      <div className="text-xs text-white/50">
                        {creditorAddress.slice(0, 6)}...{creditorAddress.slice(-4)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-red-400">
                      ${amount.toFixed(2)}
                    </span>
                    <button
                      onClick={() => onPayIndividual(creditorAddress, amount)}
                      disabled={isSettling}
                      className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded transition-colors disabled:opacity-50"
                    >
                      {isSettling ? 'Paying...' : 'Pay'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pay all button */}
          <div className="pt-2 border-t border-white/10">
            <button
              onClick={onPayAll}
              disabled={isSettling}
              className="w-full py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {isSettling ? 'Paying...' : `Pay All ($${Math.abs(totalDebt).toFixed(2)})`}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}



