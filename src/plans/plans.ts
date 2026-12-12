/**
 * Planes de suscripción (estructura para la Fase 2; sin pagos todavía).
 *
 * Hoy el usuario siempre es 'pilot' (todo habilitado). Cuando existan cuentas,
 * el plan vendrá del backend (por ejemplo, de Stripe vía Supabase) y
 * `currentPlan()` lo devolverá. Las pantallas solo preguntan `can(feature)`.
 */
export type PlanId = 'pilot' | 'free' | 'premium';

export type Feature =
  | 'read_free_books'
  | 'read_premium_books'
  | 'audio'
  | 'ai_summary'
  | 'ai_chat'
  | 'highlights'
  | 'export_data';

export interface Plan {
  id: PlanId;
  name: string;
  priceUsdMonth: number;
  features: Feature[];
  limits: { aiSummariesPerMonth: number; aiChatMessagesPerMonth: number };
}

export const PLANS: Record<PlanId, Plan> = {
  pilot: {
    id: 'pilot', name: 'Piloto personal', priceUsdMonth: 0,
    features: ['read_free_books', 'read_premium_books', 'audio', 'ai_summary', 'ai_chat', 'highlights', 'export_data'],
    limits: { aiSummariesPerMonth: Infinity, aiChatMessagesPerMonth: Infinity },
  },
  free: {
    id: 'free', name: 'Gratis', priceUsdMonth: 0,
    features: ['read_free_books', 'audio', 'highlights'],
    limits: { aiSummariesPerMonth: 0, aiChatMessagesPerMonth: 0 },
  },
  premium: {
    id: 'premium', name: 'Premium', priceUsdMonth: 6.99,
    features: ['read_free_books', 'read_premium_books', 'audio', 'ai_summary', 'ai_chat', 'highlights', 'export_data'],
    limits: { aiSummariesPerMonth: 10, aiChatMessagesPerMonth: 300 },
  },
};

export function currentPlan(): Plan {
  return PLANS.pilot;
}

export function can(feature: Feature): boolean {
  return currentPlan().features.includes(feature);
}
