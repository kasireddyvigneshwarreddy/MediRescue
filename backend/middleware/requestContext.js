import { randomUUID } from 'node:crypto';

export function requestContext(req, res, next) {
  const suppliedId = req.get('x-request-id');
  const requestId = typeof suppliedId === 'string' && /^[A-Za-z0-9._-]{1,80}$/.test(suppliedId)
    ? suppliedId
    : randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}
