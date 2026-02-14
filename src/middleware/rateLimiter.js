const { AppError } = require('./errorHandler');

class RateLimiter {
  constructor() {
    this.requests = new Map();
  }

  limit(windowMs, max) {
    return (req, res, next) => {
      const ip = req.ip || req.connection.remoteAddress;
      const now = Date.now();
      const windowStart = now - windowMs;

      // Get or create request log for this IP
      if (!this.requests.has(ip)) {
        this.requests.set(ip, []);
      }

      const requestLog = this.requests.get(ip);

      // Remove old requests outside the window
      const recentRequests = requestLog.filter(time => time > windowStart);
      this.requests.set(ip, recentRequests);

      // Check if limit exceeded
      if (recentRequests.length >= max) {
        return next(
          new AppError(
            `Too many requests. Please try again later.`,
            429
          )
        );
      }

      // Add current request
      recentRequests.push(now);
      this.requests.set(ip, recentRequests);

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', max - recentRequests.length);
      res.setHeader('X-RateLimit-Reset', new Date(now + windowMs).toISOString());

      next();
    };
  }

  // Clean up old entries periodically
  cleanup() {
    const now = Date.now();
    const maxAge = 60 * 60 * 1000; // 1 hour

    for (const [ip, requests] of this.requests.entries()) {
      const recentRequests = requests.filter(time => time > now - maxAge);
      if (recentRequests.length === 0) {
        this.requests.delete(ip);
      } else {
        this.requests.set(ip, recentRequests);
      }
    }
  }
}

const rateLimiter = new RateLimiter();

// Run cleanup every 10 minutes
setInterval(() => rateLimiter.cleanup(), 10 * 60 * 1000);

module.exports = rateLimiter;
