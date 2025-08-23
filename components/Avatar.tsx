"use client"

import Image from "next/image";
import { generateAvatar, generateEmojiAvatar } from "@/lib/avatar-generator";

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

  // Determine which emoji to show (priority: fallback > deterministic)
  let displayEmoji = ''
  
  if (emojiFallback) {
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
      <span 
        className="leading-none"
        style={{ fontSize: size * 0.8 }}
      >
        {displayEmoji}
      </span>
    </div>
  );
}



