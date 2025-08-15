"use client"

import Image from "next/image";
import { generateAvatar, generateEmojiAvatar } from "@/lib/avatar-generator";
import { BDSMContract } from "@/lib/contracts";
import { useState, useEffect } from "react";

type AvatarProps = {
  name: string;
  address?: string;
  src?: string;
  size?: number;
  className?: string;
  emojiFallback?: string;
  style?: 'emoji' | 'gradient' | 'geometric' | 'initials' | 'wallet';
};

export default function Avatar({ 
  name, 
  address,
  src, 
  size = 36, 
  className = "", 
  emojiFallback,
  style = 'emoji'
}: AvatarProps) {
  const [contractEmoji, setContractEmoji] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  // Fetch emoji from contract if address is provided
  useEffect(() => {
    if (address && !emojiFallback) {
      setIsLoading(true)
      BDSMContract.getUserEmoji(address as `0x${string}`)
        .then((emoji) => {
          setContractEmoji(emoji)
          setIsLoading(false)
        })
        .catch(() => {
          setContractEmoji('')
          setIsLoading(false)
        })
    }
  }, [address, emojiFallback])
  
  // If we have a custom src image, use that
  if (src) {
    return (
      <div
        className={`relative rounded-full overflow-hidden ${className}`}
        style={{ width: size, height: size }}
        aria-label={`${name} avatar`}
        title={name}
      >
        <Image src={src} alt={name} fill sizes={`${size}px`} className="object-cover" />
      </div>
    );
  }

  // Generate deterministic avatar based on address or name
  const identifier = address || name
  const avatar = generateAvatar(identifier, name, style)
  
  // If emojiFallback is provided, use that instead (no background)
  if (emojiFallback) {
    return (
      <div
        className={`relative grid place-items-center select-none ${className}`}
        style={{ 
          width: size, 
          height: size
        }}
        aria-label={`${name} avatar`}
        title={name}
      >
        <span 
          className="leading-none"
          style={{ fontSize: size * 0.8 }}
        >
          {emojiFallback}
        </span>
      </div>
    );
  }

  // Determine which emoji to show (priority: contract emoji > fallback > deterministic)
  let displayEmoji = ''
  
  if (contractEmoji) {
    // Use emoji from contract if available
    displayEmoji = contractEmoji
  } else if (emojiFallback) {
    // Use provided fallback emoji
    displayEmoji = emojiFallback
  } else {
    // Generate deterministic emoji based on address or name
    const emojiIdentifier = address || name
    displayEmoji = generateEmojiAvatar(emojiIdentifier)
  }
  
  return (
    <div
      className={`relative grid place-items-center select-none ${className}`}
      style={{ 
        width: size, 
        height: size
      }}
      aria-label={`${name} avatar`}
      title={name}
    >
      {isLoading ? (
        <div className="w-4 h-4 border border-white/40 border-t-transparent rounded-full animate-spin" />
      ) : (
        <span 
          className="leading-none"
          style={{ fontSize: size * 0.8 }}
        >
          {displayEmoji}
        </span>
      )}
    </div>
  );
}



