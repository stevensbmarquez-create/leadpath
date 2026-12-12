/**
 * Precios aproximados en USD por millón de tokens (entrada / salida).
 * Fuente: tabla oficial de Anthropic (dic. 2026). Si cambian, edita aquí.
 */
export const PRICES: Record<string, { in: number; out: number }> = {
  'claude-haiku-5-5': { in: 0.1, out: 0.5 },
  'claude-sonnet-5-5': { in: 2, out: 10 },
  'claude-sonnet-5': { in: 2, out: 10 },
  'claude-opus-5-5': { in: 4, out: 20 },
  'claude-haiku-4-5': { in: 1, out: 5 },
  'claude-sonnet-4-6': { in: 3, out: 15 },
};
// Si el modelo no está en la tabla, se asume un precio alto para no quedarse corto.
const UNKNOWN = { in: 5, out: 25 };

export function costUsd(model: string, inputTokens: number, outputTokens: number): number {
  const key = Object.keys(PRICES).find((k) => model === k || model.startsWith(k + '-')) ?? '';
  const p = PRICES[key] ?? UNKNOWN;
  return (inputTokens * p.in + outputTokens * p.out) / 1_000_000;
}

export const fmtUsd = (n: number) => (n < 0.01 && n > 0 ? `$${n.toFixed(4)}` : `$${n.toFixed(2)}`);
