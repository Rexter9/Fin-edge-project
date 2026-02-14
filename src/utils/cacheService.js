class CacheService {
  constructor() {
    this.cache = new Map();
    this.defaultTTL = parseInt(process.env.CACHE_TTL) || 300; // 5 minutes default
  }

  set(key, value, ttl = this.defaultTTL) {
    const expiresAt = Date.now() + (ttl * 1000);
    this.cache.set(key, {
      value,
      expiresAt
    });
  }

  get(key) {
    const item = this.cache.get(key);

    if (!item) {
      return null;
    }

    // Check if expired
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  delete(key) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }

  // Clear expired entries
  cleanup() {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  // Get cache stats
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  // Check if key exists and is valid
  has(key) {
    const item = this.cache.get(key);
    return item !== null;
  }
}

// Create singleton instance
const cacheService = new CacheService();

// Run cleanup every minute
setInterval(() => cacheService.cleanup(), 60 * 1000);

module.exports = cacheService;
