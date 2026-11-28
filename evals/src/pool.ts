import { FatalRunError } from "./errors.ts";

export interface PoolResult<T> {
  results: T[];
  /** Set when a FatalRunError (billing/auth) stopped the run early. */
  abortedReason?: string;
}

/**
 * Runs job groups one after another. Within a group the first job runs alone, then the rest run
 * `limit` at a time.
 *
 * Why: every job in a group (one condition) shares the same cacheable system prompt. If the first
 * `limit` jobs start together, none of them finds the cache warm, so each pays the cache *write*
 * price (1.25× input) and small runs end up costing more than with no caching at all. Running one
 * job first warms the cache; everything after it reads at ~0.1×.
 */
export async function runWarmPool<T>(groups: (() => Promise<T>)[][], limit: number): Promise<PoolResult<T>> {
  const results: T[] = [];
  let abortedReason: string | undefined;

  const runOne = async (job: () => Promise<T>) => {
    try {
      results.push(await job());
    } catch (e) {
      // Billing/auth errors will fail every remaining call: stop, but keep what we have.
      if (e instanceof FatalRunError) abortedReason ??= e.message;
      else throw e;
    }
  };

  for (const group of groups) {
    if (abortedReason || !group.length) continue;
    const [first, ...rest] = group;
    await runOne(first);
    const queue = [...rest];
    await Promise.all(
      Array.from({ length: Math.min(limit, queue.length) }, async () => {
        while (queue.length && !abortedReason) await runOne(queue.shift()!);
      }),
    );
  }
  return { results, abortedReason };
}
