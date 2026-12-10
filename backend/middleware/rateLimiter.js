export function createRateLimiter({ windowMs = 60_000, max = 10, now = Date.now } = {}) {
  const clients = new Map();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const timestamp = now();
    let record = clients.get(key);

    if (!record || record.resetAt <= timestamp) {
      record = { count: 0, resetAt: timestamp + windowMs };
      clients.set(key, record);
    }

    if (record.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((record.resetAt - timestamp) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        success: false,
        message: 'Too many attempts. Please wait before trying again.',
      });
    }

    record.count += 1;
    return next();
  };
}
