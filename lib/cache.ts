interface CacheOptions {
  ttl?: number
  maxSize?: number
}

class Cache {
  private cache = new Map<string, { data: any; timestamp: number; hits: number }>()
  private ttl: number
  private maxSize: number
  private accessOrder: string[] = []

  constructor(options: CacheOptions = {}) {
    this.ttl = options.ttl || 5 * 60 * 1000 // 5 minutes default
    this.maxSize = options.maxSize || 100
  }

  set(key: string, data: any, customTTL?: number): void {
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.accessOrder.shift()
      if (oldestKey) this.cache.delete(oldestKey)
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      hits: 0
    })
    
    this.accessOrder = this.accessOrder.filter(k => k !== key)
    this.accessOrder.push(key)
  }

  get(key: string): any | null {
    const item = this.cache.get(key)
    if (!item) return null

    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key)
      this.accessOrder = this.accessOrder.filter(k => k !== key)
      return null
    }

    item.hits++
    this.accessOrder = this.accessOrder.filter(k => k !== key)
    this.accessOrder.push(key)

    return item.data
  }

  has(key: string): boolean {
    const item = this.cache.get(key)
    if (!item) return false
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key)
      this.accessOrder = this.accessOrder.filter(k => k !== key)
      return false
    }
    return true
  }

  invalidate(pattern?: string): void {
    if (!pattern) {
      this.cache.clear()
      this.accessOrder = []
      return
    }

    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key)
        this.accessOrder = this.accessOrder.filter(k => k !== key)
      }
    }
  }

  clear(): void {
    this.cache.clear()
    this.accessOrder = []
  }

  generateKey(params: Record<string, any>): string {
    return Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${JSON.stringify(value)}`)
      .join('|')
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      entries: Array.from(this.cache.entries()).map(([key, value]) => ({
        key,
        age: Date.now() - value.timestamp,
        hits: value.hits
      }))
    }
  }
}

export const eventCache = new Cache({ ttl: 5 * 60 * 1000, maxSize: 200 })
export const imageCache = new Cache({ ttl: 60 * 60 * 1000, maxSize: 500 })
export const uiStateCache = new Cache({ ttl: 10 * 60 * 1000, maxSize: 100 })

export function createCache(options: CacheOptions = {}) {
  return new Cache(options)
}

export { Cache }