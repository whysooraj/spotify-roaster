import crypto from 'node:crypto';

export const OWNER_COOKIE = 'sr_owner_id';
const TOKEN_RE = /^[a-f0-9]{64}$/;
const MAX_RATE_ENTRIES = 1000;
const rateBuckets = new Map();

export function hashOwnerToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

export function getOrCreateOwnerToken(request) {
    const existing = request.cookies.get(OWNER_COOKIE)?.value;
    if (typeof existing === 'string' && TOKEN_RE.test(existing)) {
        return { token: existing, isNew: false };
    }
    return { token: crypto.randomBytes(32).toString('hex'), isNew: true };
}

export function isRoastOwner(request, roast) {
    const token = request.cookies.get(OWNER_COOKIE)?.value;
    const storedHash = roast?.owner_hash;
    if (typeof token !== 'string' || !TOKEN_RE.test(token)) return false;
    if (typeof storedHash !== 'string' || !TOKEN_RE.test(storedHash)) return false;
    const actual = Buffer.from(hashOwnerToken(token), 'hex');
    const expected = Buffer.from(storedHash, 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export function setOwnerCookie(response, token, request) {
    const reqProto = request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':', '');
    response.cookies.set(OWNER_COOKIE, token, {
        httpOnly: true,
        secure: reqProto === 'https',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
    });
}

export function toPublicRoast(roast) {
    if (!roast || typeof roast !== 'object') return roast;
    const { owner_hash: _ownerHash, ...publicFields } = roast;
    return publicFields;
}

// ponytail: in-memory per-instance rate limit; move to Redis/Upstash if running multi-instance in production
export function checkRateLimit(request, limit = 10, windowMs = 60_000) {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'local';
    const now = Date.now();
    const entry = rateBuckets.get(ip);

    if (!entry || now >= entry.resetAt) {
        if (rateBuckets.size >= MAX_RATE_ENTRIES) {
            for (const [k, v] of rateBuckets) {
                if (now >= v.resetAt) rateBuckets.delete(k);
            }
            if (rateBuckets.size >= MAX_RATE_ENTRIES) {
                rateBuckets.delete(rateBuckets.keys().next().value);
            }
        }
        rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
    }

    if (entry.count >= limit) return false;
    entry.count += 1;
    return true;
}
