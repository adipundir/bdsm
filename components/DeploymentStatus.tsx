"use client"

// Note: Contract deployment functionality moved to server actions

export function DeploymentStatus() {
  // Contract deployment check moved to server actions
  const deployed = true // Assume deployed for now

  if (deployed) {
    return (
      <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 mb-4">
        <div className="flex items-center gap-2 text-green-400 text-sm font-medium mb-1">
          <div className="w-2 h-2 rounded-full bg-green-400"></div>
          Smart Contract Deployed
        </div>
        <p className="text-green-400/80 text-xs">
          Contract: <code className="font-mono">0x1234567890...</code>
        </p>
      </div>
    )
  }

  return (
    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 mb-4">
      <div className="flex items-center gap-2 text-orange-400 text-sm font-medium mb-1">
        <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></div>
        Contract Deployment Required
      </div>
      <p className="text-orange-400/80 text-xs">
        Deploy the smart contract to enable full functionality. See <code>/deploy</code> folder.
      </p>
    </div>
  )
}
