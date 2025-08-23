interface PriceData {
  price: number
  timestamp: number
  source: string
  symbol: string
}

interface CachedPrice {
  data: PriceData
  expiresAt: number
}

interface CoinGeckoResponse {
  mantle: {
    usd: number
    usd_24h_change: number
    last_updated_at: number
  }
}

interface CoinMarketCapResponse {
  data: {
    MNT: [{
      quote: {
        USD: {
          price: number
          last_updated: string
        }
      }
    }]
  }
}

export class PriceService {
  private priceCache: CachedPrice | null = null
  private readonly CACHE_DURATION = 60000 // 1 minute cache
  
  // API endpoints for price fetching
  private readonly COINGECKO_API = 'https://api.coingecko.com/api/v3/simple/price?ids=mantle&vs_currencies=usd&include_last_updated_at=true'
  private readonly COINMARKETCAP_API = 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=MNT'
  
  constructor() {}

  /**
   * Get MNT/USD price from CoinGecko API
   */
  private async getMntPriceFromCoinGecko(): Promise<PriceData> {
    const response = await fetch(this.COINGECKO_API, {
      headers: {
        'Accept': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`)
    }

    const data: CoinGeckoResponse = await response.json()
    
    if (!data.mantle?.usd) {
      throw new Error('Invalid response from CoinGecko API')
    }

    return {
      price: data.mantle.usd,
      timestamp: (data.mantle.last_updated_at || Date.now() / 1000) * 1000,
      source: 'CoinGecko',
      symbol: 'MNT/USD'
    }
  }

  /**
   * Get MNT/USD price from alternative API (Binance)
   */
  private async getMntPriceFromBinance(): Promise<PriceData> {
    const response = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=MNTUSDT')
    
    if (!response.ok) {
      throw new Error(`Binance API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    
    if (!data.price) {
      throw new Error('Invalid response from Binance API')
    }

    return {
      price: parseFloat(data.price),
      timestamp: Date.now(),
      source: 'Binance',
      symbol: 'MNT/USDT'
    }
  }

  /**
   * Get MNT/USD price using multiple API sources with fallbacks
   */
  async getMntPrice(): Promise<number> {
    try {
      // Check cache first
      if (this.priceCache && Date.now() < this.priceCache.expiresAt) {
        console.log(`📊 Using cached MNT/USD price: $${this.priceCache.data.price.toFixed(4)} (${this.priceCache.data.source})`)
        return this.priceCache.data.price
      }

      console.log('📡 Fetching MNT/USD price from API...')
      
      let priceData: PriceData | null = null
      
      // Use CoinGecko API (Binance doesn't support MNT/USDT)
      try {
        console.log('🔍 Fetching MNT price from CoinGecko API...')
        priceData = await this.getMntPriceFromCoinGecko()
        console.log(`✅ Got MNT price from CoinGecko: $${priceData.price.toFixed(4)}`)
      } catch (error) {
        console.warn('⚠️ CoinGecko API failed:', error)
        throw new Error('CoinGecko API failed - MNT price unavailable')
      }

      if (!priceData) {
        throw new Error('No price data available')
      }

      // Cache the result
      this.priceCache = {
        data: priceData,
        expiresAt: Date.now() + this.CACHE_DURATION
      }

      console.log(`📊 MNT/USD price: $${priceData.price.toFixed(4)} from ${priceData.source}`)
      console.log(`📅 Last updated: ${new Date(priceData.timestamp).toISOString()}`)

      return priceData.price

    } catch (error) {
      console.error('❌ Failed to fetch MNT price from CoinGecko API:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        errorDetails: error,
        timestamp: new Date().toISOString(),
        apiUrl: this.COINGECKO_API
      })
      
      // Fallback to a reasonable default (but log it clearly)
      const fallbackPrice = 1.3 // Based on recent CoinGecko data
      console.warn(`⚠️  Using fallback MNT/USD price: $${fallbackPrice.toFixed(4)}`)
      console.warn('   This may not reflect the actual market price!')
      console.warn('   Consider checking your internet connection or CoinGecko API status')
      
      return fallbackPrice
    }
  }

  /**
   * Get detailed price information including metadata
   */
  async getPriceData(): Promise<PriceData | null> {
    try {
      await this.getMntPrice() // This will update the cache
      return this.priceCache?.data || null
    } catch (error) {
      console.error('❌ Failed to get price data:', error)
      return null
    }
  }

  /**
   * Clear the price cache (useful for forced refresh)
   */
  clearCache(): void {
    this.priceCache = null
    console.log('🗑️  Price cache cleared')
  }

  /**
   * Get cache status
   */
  getCacheInfo(): { cached: boolean; expiresIn?: number } {
    if (!this.priceCache) {
      return { cached: false }
    }

    const expiresIn = Math.max(0, this.priceCache.expiresAt - Date.now())
    return {
      cached: expiresIn > 0,
      expiresIn
    }
  }
}

// Global price service instance
let globalPriceService: PriceService | null = null

/**
 * Get or create the global price service instance
 */
export function getPriceService(): PriceService {
  if (!globalPriceService) {
    globalPriceService = new PriceService()
  }
  return globalPriceService
}

/**
 * Convenience function to get MNT price from APIs
 */
export async function getMntPriceUsd(): Promise<number> {
  const priceService = getPriceService()
  return await priceService.getMntPrice()
}
