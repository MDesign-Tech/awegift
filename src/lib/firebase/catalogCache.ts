import "server-only";
import { adminDb } from "@/lib/firebase/admin";

const CACHE_TTL_MS = 60_000;

type CacheEntry = { value: unknown; fetchedAt: number };
type CatalogCacheState = {
  entries: Map<string, CacheEntry>;
  requests: Map<string, Promise<unknown>>;
  retryAfter: Map<string, number>;
  errors: Map<string, unknown>;
};

const globalCache = globalThis as typeof globalThis & {
  __awegiftCatalogCache?: CatalogCacheState;
};

const cache = (globalCache.__awegiftCatalogCache ??= {
  entries: new Map(),
  requests: new Map(),
  retryAfter: new Map(),
  errors: new Map(),
});

async function getCachedCollection<T>(
  cacheKey: string,
  collectionName: string,
  orderBy?: string
): Promise<T[]> {
  const now = Date.now();
  const entry = cache.entries.get(cacheKey);
  if (entry && now - entry.fetchedAt < CACHE_TTL_MS) return entry.value as T[];
  if (now < (cache.retryAfter.get(cacheKey) || 0)) {
    if (entry) return entry.value as T[];
    throw cache.errors.get(cacheKey) || new Error("Firestore retry is paused after a database failure.");
  }

  const pending = cache.requests.get(cacheKey);
  if (pending) return pending as Promise<T[]>;

  const request = (async () => {
    try {
      const collection = adminDb.collection(collectionName);
      const query = orderBy ? collection.orderBy(orderBy) : collection;
      const snapshot = await query.get();
      const value = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })) as T[];
      cache.entries.set(cacheKey, { value, fetchedAt: Date.now() });
      cache.retryAfter.delete(cacheKey);
      cache.errors.delete(cacheKey);
      return value;
    } catch (error) {
      cache.retryAfter.set(cacheKey, Date.now() + CACHE_TTL_MS);
      cache.errors.set(cacheKey, error);
      if (entry) {
        console.warn(`Serving cached ${collectionName} after Firestore read failed.`, error);
        return entry.value as T[];
      }
      throw error;
    } finally {
      cache.requests.delete(cacheKey);
    }
  })();

  cache.requests.set(cacheKey, request);
  return request;
}

export function getCatalogProducts<T = Record<string, unknown>>() {
  // Do not order this query by meta.createdAt: Firestore omits documents that
  // do not contain the ordered field, which makes older/incompletely migrated
  // products disappear from the public catalog.
  return getCachedCollection<T>("products", "products");
}

export function getCatalogCategories<T = Record<string, unknown>>() {
  return getCachedCollection<T>("categories", "categories", "name");
}

export function invalidateCatalogCache(...keys: Array<"products" | "categories">) {
  for (const key of keys) {
    cache.entries.delete(key);
    cache.retryAfter.delete(key);
    cache.errors.delete(key);
  }
}
