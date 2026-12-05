const TTL_MS = 4 * 60_000;

type Entry = { at: number; promise: Promise<string> };

export function createSrcCache(now: () => number = Date.now) {
  const entries = new Map<string, Entry>();
  return {
    /** Resolve through the cache; failures are never kept, `fresh` skips a cached value. */
    resolve(
      key: string,
      load: () => Promise<string>,
      fresh = false,
    ): Promise<string> {
      const hit = entries.get(key);
      if (!fresh && hit && now() - hit.at < TTL_MS) return hit.promise;
      const promise = load();
      const entry = { at: now(), promise };
      entries.set(key, entry);
      promise.catch(() => {
        if (entries.get(key) === entry) entries.delete(key);
      });
      return promise;
    },
    clear: () => entries.clear(),
  };
}

export const srcCache = createSrcCache();
