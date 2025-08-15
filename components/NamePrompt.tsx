"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generateEmojiAvatar } from '@/lib/avatar-generator'

interface NamePromptProps {
  onSaveName: (name: string) => void
  onSaveProfile?: (name: string, emoji: string) => Promise<void>
  isEditing?: boolean
  isExternalLoading?: boolean
}

export function NamePrompt({ onSaveName, onSaveProfile, isEditing = false, isExternalLoading = false }: NamePromptProps) {
  const [name, setName] = useState('')
  const [selectedEmoji, setSelectedEmoji] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Popular emoji options for quick selection
  const popularEmojis = [
    '🚀', '⚡', '🔥', '💎', '🎯', '🌟', '💪', '🎉',
    '😎', '🤔', '😤', '🥳', '🤯', '😅', '🙃', '😏',
    '🦄', '🐧', '🦊', '🐻', '🐨', '🦋', '🌈', '🎨'
  ]

  // Generate deterministic emoji based on name
  const generatedEmoji = name ? generateEmojiAvatar(name) : '🎭'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setIsSubmitting(true)
    
    try {
      // Use selected emoji or fallback to generated one
      const finalEmoji = selectedEmoji || generatedEmoji
      
      // If onSaveProfile is provided, save both name and emoji
      if (onSaveProfile) {
        await onSaveProfile(name.trim(), finalEmoji)
      } else {
        onSaveName(name.trim())
      }
    } catch (error) {
      console.error('Failed to save:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-black border border-white/20 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            {isEditing ? 'Update Your Name ✏️' : 'Welcome to BDSM! 👋'}
          </h2>
          <p className="text-white/70 text-sm">
            {isEditing 
              ? 'What would you like us to call you?' 
              : 'What should we call you? This helps personalize your experience.'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-white/80 mb-2">
              Your Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all"
              autoFocus
              maxLength={50}
            />
          </div>

          {!isEditing && (
            <div>
              <label className="block text-sm font-medium text-white/80 mb-3">
                Pick Your Avatar
              </label>
              
              {/* Current selection preview */}
              <div className="flex items-center gap-3 mb-4 p-3 bg-white/5 rounded-xl border border-white/20">
                <div className="w-12 h-12 grid place-items-center">
                  <span className="text-2xl">{selectedEmoji || generatedEmoji}</span>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white">
                    {selectedEmoji ? 'Custom choice' : 'Auto-generated'}
                  </div>
                  <div className="text-xs text-white/60">
                    {selectedEmoji ? 'You picked this emoji' : `Based on "${name || 'your name'}"`}
                  </div>
                </div>
              </div>

              {/* Emoji grid */}
              <div className="grid grid-cols-8 gap-2 mb-3">
                {popularEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(selectedEmoji === emoji ? '' : emoji)}
                    className={`w-10 h-10 grid place-items-center text-xl rounded-lg border transition-all ${
                      selectedEmoji === emoji
                        ? 'bg-white/20 border-white/40 scale-110'
                        : 'bg-white/5 border-white/20 hover:bg-white/10 hover:border-white/30'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Reset to auto-generated */}
              <button
                type="button"
                onClick={() => setSelectedEmoji('')}
                className="w-full text-xs text-white/60 hover:text-white/80 transition-colors py-2"
              >
                Use auto-generated emoji ({generatedEmoji})
              </button>
            </div>
          )}

          <Button
            type="submit"
            disabled={!name.trim() || isSubmitting || isExternalLoading}
            className="w-full bg-white text-black hover:bg-white/90 font-medium py-3"
          >
            {(isSubmitting || isExternalLoading) ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                {isExternalLoading ? 'Sending transaction...' : (isEditing ? 'Saving...' : 'Getting started...')}
              </div>
            ) : (
              isEditing ? 'Save Changes' : 'Get Started'
            )}
          </Button>
        </form>

        <p className="text-xs text-white/50 text-center mt-4">
          Your name is stored locally on your device and never shared.
        </p>
      </div>
    </div>
  )
}
