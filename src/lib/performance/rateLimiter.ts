interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export class RateLimiter {
  private static limits = new Map<string, RateLimitEntry>();
  private static readonly WINDOW_MS = 60 * 1000; // 1 minute
  private static readonly MAX_REQUESTS = 10; // 10 requests per minute

  static isAllowed(identifier: string): boolean {
    const now = Date.now();
    const entry = this.limits.get(identifier);

    if (!entry) {
      this.limits.set(identifier, {
        count: 1,
        resetTime: now + this.WINDOW_MS
      });
      return true;
    }

    // Reset if window has passed
    if (now > entry.resetTime) {
      this.limits.set(identifier, {
        count: 1,
        resetTime: now + this.WINDOW_MS
      });
      return true;
    }

    // Check if limit exceeded
    if (entry.count >= this.MAX_REQUESTS) {
      return false;
    }

    // Increment count
    entry.count++;
    return true;
  }

  static getRemainingRequests(identifier: string): number {
    const entry = this.limits.get(identifier);
    if (!entry) return this.MAX_REQUESTS;
    
    const now = Date.now();
    if (now > entry.resetTime) return this.MAX_REQUESTS;
    
    return Math.max(0, this.MAX_REQUESTS - entry.count);
  }

  static getResetTime(identifier: string): number {
    const entry = this.limits.get(identifier);
    return entry ? entry.resetTime : Date.now() + this.WINDOW_MS;
  }

  // Clean up old entries
  static cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.limits.entries()) {
      if (now > entry.resetTime) {
        this.limits.delete(key);
      }
    }
  }
}
