/**
 * USD per million tokens. Cache writes use the 5-minute TTL rate.
 * Override or add models with EVAL_PRICES='{"model-id":{"input":..,"output":..,"cacheWrite":..,"cacheRead":..}}'.
 * Check https://platform.claude.com/docs/en/about-claude/pricing before trusting these.
 */
export interface Price {
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
}

const DEFAULT_PRICES: Record<string, Price> = {
  "claude-sonnet-5-5": { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.2 },
};

const prices: Record<string, Price> = { ...DEFAULT_PRICES, ...(process.env.EVAL_PRICES ? JSON.parse(process.env.EVAL_PRICES) : {}) };

export interface Usage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

/** Cost of one API response, or undefined if the model's price is unknown. */
export function costOf(model: string, u: Usage): number | undefined {
  const p = prices[model];
  if (!p) return undefined;
  return (
    (u.input_tokens * p.input +
      (u.cache_creation_input_tokens ?? 0) * p.cacheWrite +
      (u.cache_read_input_tokens ?? 0) * p.cacheRead +
      u.output_tokens * p.output) /
    1e6
  );
}
