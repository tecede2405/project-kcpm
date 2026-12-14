import NodeCache from "node-cache";

// useClones: false avoids deep-cloning plain objects on every read;
// callers must treat cached objects as read-only.
const cache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
  useClones: false,
});

export const CACHE_PREFIXES = {
  PRODUCTS: "products:",
  DASHBOARD: "dashboard:",
};

export const buildCacheKey = (prefix, parts = {}) => {
  const sorted = Object.keys(parts)
    .sort()
    .map((k) => `${k}=${parts[k] ?? ""}`)
    .join("&");
  return `${prefix}${sorted}`;
};

export const getCache = (key) => cache.get(key);

export const setCache = (key, value, ttlSeconds = 60) => {
  cache.set(key, value, ttlSeconds);
};

export const invalidateCacheByPrefix = (prefix) => {
  const keys = cache.keys().filter((key) => key.startsWith(prefix));
  if (keys.length > 0) {
    cache.del(keys);
  }
};

/**
 * Sets Cache-Control headers for public read-only endpoints.
 */
export const setPublicCacheHeaders = (res, maxAgeSeconds = 60) => {
  res.set(
    "Cache-Control",
    `public, max-age=${maxAgeSeconds}, stale-while-revalidate=${maxAgeSeconds * 5}`
  );
};

/**
 * Wraps an async data fetcher with in-memory TTL caching.
 * Sets X-Cache (HIT/MISS) header for observability.
 */
export const getOrSetCache = async (key, ttlSeconds, fetcher, res = null) => {
  const cached = cache.get(key);
  if (cached !== undefined) {
    if (res) res.set("X-Cache", "HIT");
    return cached;
  }

  const data = await fetcher();
  cache.set(key, data, ttlSeconds);
  if (res) res.set("X-Cache", "MISS");
  return data;
};
