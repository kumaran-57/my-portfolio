interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAfterSeconds: number;
}

const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_REQUESTS = 5;

export class SlidingWindowRateLimiter {
  private readonly store = new Map<string, RateLimitEntry>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(
    windowMs: number = DEFAULT_WINDOW_MS,
    maxRequests: number = DEFAULT_MAX_REQUESTS
  ) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  public check(key: string, now: number = Date.now()): RateLimitResult {
    const cutoff = now - this.windowMs;
    const entry = this.store.get(key);
    const activeTimestamps = entry
      ? entry.timestamps.filter((timestamp) => timestamp > cutoff)
      : [];

    if (activeTimestamps.length >= this.maxRequests) {
      const oldest = activeTimestamps[0] ?? now;
      const resetAfterMs = Math.max(1000, oldest + this.windowMs - now);
      this.store.set(key, { timestamps: activeTimestamps });
      return {
        allowed: false,
        remaining: 0,
        resetAfterSeconds: Math.ceil(resetAfterMs / 1000),
      };
    }

    activeTimestamps.push(now);
    this.store.set(key, { timestamps: activeTimestamps });

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - activeTimestamps.length),
      resetAfterSeconds: Math.ceil(this.windowMs / 1000),
    };
  }

  public reset(): void {
    this.store.clear();
  }
}

export const contactRateLimiter = new SlidingWindowRateLimiter();
