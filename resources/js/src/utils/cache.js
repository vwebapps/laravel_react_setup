const CACHE_PREFIX = 'app_cache_';

export function setCache(key, value, ttlMs) {
    const payload = {
        value,
        expiresAt: Date.now() + ttlMs,
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(payload));
}

export function getCache(key) {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;

    try {
        const parsed = JSON.parse(raw);
        if (Date.now() > parsed.expiresAt) {
            localStorage.removeItem(CACHE_PREFIX + key);
            return null;
        }
        return parsed.value;
    } catch {
        localStorage.removeItem(CACHE_PREFIX + key);
        return null;
    }
}

export function clearCache(key) {
    localStorage.removeItem(CACHE_PREFIX + key);
}

export function clearAllCache() {
    Object.keys(localStorage)
        .filter(k => k.startsWith(CACHE_PREFIX))
        .forEach(k => localStorage.removeItem(k));
}