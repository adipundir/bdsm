/**
 * Avatar generation system for BDSM
 * Creates deterministic avatars based on wallet address or name
 */

// Color palettes for different avatar styles
const AVATAR_COLORS = {
  backgrounds: [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
    '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D2B4DE'
  ],
  
  patterns: [
    '#FFFFFF', '#2C3E50', '#E74C3C', '#3498DB', '#2ECC71',
    '#F39C12', '#9B59B6', '#34495E', '#1ABC9C', '#E67E22'
  ]
}

// Geometric patterns for avatar backgrounds
const GEOMETRIC_PATTERNS = [
  'dots', 'stripes', 'triangles', 'hexagons', 'circles', 'waves'
]

// Emoji sets for different avatar styles - more variety for unique wallet addresses
const AVATAR_EMOJIS = {
  animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐙', '🦄', '🐵', '🐺', '🐦', '🦅', '🐢', '🦈', '🐳', '🐧', '🦒'],
  faces: ['😀', '😃', '😄', '😁', '😆', '😊', '😇', '🙂', '😉', '😌', '😍', '🤗', '🤔', '😎', '🤓', '🥳', '😋', '🤪', '😜', '🥸', '🤯', '🥶', '🥵', '😱', '🤠'],
  objects: ['🎯', '🎲', '🎪', '🎨', '🎭', '🎡', '🎢', '🎠', '🎳', '🎮', '🃏', '🚀', '⚡', '💎', '🔮', '🎸', '🎺', '🎷', '🥁', '🎹', '🎤', '🏆', '⚽', '🏀', '🎾'],
  nature: ['🌟', '⭐', '🌙', '☀️', '🌈', '🔥', '💧', '🌿', '🌸', '🌺', '🍀', '🌲', '🍄', '🦋', '🐝', '🌵', '🌊', '⛄', '🌀', '🌪️', '🌋', '🏔️', '🗻', '🌍', '🪐']
}

/**
 * Generate a deterministic hash from input string
 */
function generateHash(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}

/**
 * Get deterministic random value based on hash and index
 */
function getHashedValue<T>(hash: number, array: T[], index: number = 0): T {
  const seedValue = hash + index * 1000
  return array[seedValue % array.length]
}

/**
 * Generate emoji avatar based on address or name
 */
export function generateEmojiAvatar(identifier: string): string {
  const hash = generateHash(identifier.toLowerCase())
  
  // Select emoji category based on hash
  const categories = Object.keys(AVATAR_EMOJIS) as Array<keyof typeof AVATAR_EMOJIS>
  const category = getHashedValue(hash, categories)
  
  // Select emoji from category
  return getHashedValue(hash, AVATAR_EMOJIS[category], 1)
}

/**
 * Generate gradient background colors
 */
export function generateGradientAvatar(identifier: string): {
  background: string
  pattern: string
  emoji: string
} {
  const hash = generateHash(identifier.toLowerCase())
  
  const bg1 = getHashedValue(hash, AVATAR_COLORS.backgrounds, 0)
  const bg2 = getHashedValue(hash, AVATAR_COLORS.backgrounds, 1)
  const pattern = getHashedValue(hash, AVATAR_COLORS.patterns, 2)
  const emoji = generateEmojiAvatar(identifier)
  
  return {
    background: `linear-gradient(135deg, ${bg1}, ${bg2})`,
    pattern,
    emoji
  }
}

/**
 * Generate blocky/geometric avatar (like GitHub's identicons)
 */
export function generateGeometricAvatar(identifier: string): {
  background: string
  blocks: boolean[][]
  color: string
} {
  const hash = generateHash(identifier.toLowerCase())
  const size = 5 // 5x5 grid
  
  // Generate symmetric pattern
  const blocks: boolean[][] = []
  for (let y = 0; y < size; y++) {
    blocks[y] = []
    for (let x = 0; x < Math.ceil(size / 2); x++) {
      const blockHash = hash + y * size + x
      blocks[y][x] = blockHash % 2 === 0
      
      // Mirror for symmetry
      if (x < Math.floor(size / 2)) {
        blocks[y][size - 1 - x] = blocks[y][x]
      }
    }
  }
  
  return {
    background: getHashedValue(hash, AVATAR_COLORS.backgrounds),
    blocks,
    color: getHashedValue(hash, AVATAR_COLORS.patterns, 1)
  }
}

/**
 * Generate initials from name
 */
export function generateInitials(name: string): string {
  if (!name) return '?'
  
  const words = name.trim().split(/\s+/)
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase()
  }
  
  return words
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')
}

/**
 * Generate wallet address avatar (shortened with emoji)
 */
export function generateWalletAvatar(address: string): {
  shortAddress: string
  emoji: string
  gradient: string
} {
  const emoji = generateEmojiAvatar(address)
  const { background } = generateGradientAvatar(address)
  
  return {
    shortAddress: `${address.slice(0, 6)}...${address.slice(-4)}`,
    emoji,
    gradient: background
  }
}

/**
 * Main avatar generation function - picks best avatar type
 */
export function generateAvatar(
  identifier: string, 
  name?: string,
  style: 'emoji' | 'gradient' | 'geometric' | 'initials' | 'wallet' = 'emoji'
): {
  type: string
  emoji?: string
  background?: string
  initials?: string
  shortAddress?: string
  gradient?: string
  blocks?: boolean[][]
  color?: string
} {
  const id = identifier || name || '0x0'
  
  switch (style) {
    case 'emoji':
      return {
        type: 'emoji',
        emoji: generateEmojiAvatar(id),
        background: getHashedValue(generateHash(id), AVATAR_COLORS.backgrounds)
      }
      
    case 'gradient':
      const gradientData = generateGradientAvatar(id)
      return {
        type: 'gradient',
        ...gradientData
      }
      
    case 'geometric':
      const geoData = generateGeometricAvatar(id)
      return {
        type: 'geometric',
        ...geoData
      }
      
    case 'initials':
      const initials = name ? generateInitials(name) : generateInitials(id)
      return {
        type: 'initials',
        initials,
        background: getHashedValue(generateHash(id), AVATAR_COLORS.backgrounds)
      }
      
    case 'wallet':
      const walletData = generateWalletAvatar(id)
      return {
        type: 'wallet',
        ...walletData
      }
      
    default:
      return generateAvatar(id, name, 'emoji')
  }
}

/**
 * Generate SVG avatar for better quality
 */
export function generateSVGAvatar(identifier: string, name?: string, size: number = 40): string {
  const avatar = generateAvatar(identifier, name, 'gradient')
  
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style>
          .emoji-text { 
            font-family: 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif; 
            font-size: ${size * 0.6}px; 
            text-anchor: middle; 
            dominant-baseline: central; 
          }
        </style>
      </defs>
      
      <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.2}"/>
      
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${avatar.background?.split(',')[0].replace('linear-gradient(135deg, ', '')};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${avatar.background?.split(',')[1].replace(')', '')};stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <text x="${size/2}" y="${size/2}" class="emoji-text">${avatar.emoji}</text>
    </svg>
  `.trim()
}
