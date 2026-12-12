/**
 * Llamadas a la función serverless (/api/*) + control de costos.
 * El navegador NUNCA tiene la clave de Anthropic: solo habla con /api.
 */
import { repo } from '../data';
import { monthKey, uid } from '../lib/dates';
import { costUsd } from './pricing';
import type { Book, ChatMessage, Settings } from '../types';
import { can } from '../plans/plans';

export interface AiStatus { configured: boolean; accessRequired: boolean; online: boolean }

let statusCache: Promise<AiStatus> | null = null;
export function aiStatus(force = false): Promise<AiStatus> {
  if (!statusCache || force) {
    statusCache = fetch('/api/status', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error();
        const j = await r.json();
        return { configured: !!j.configured, accessRequired: !!j.accessRequired, online: true };
      })
      .catch(() => { statusCache = null; return { configured: false, accessRequired: false, online: navigator.onLine }; });
  }
  return statusCache;
}

export async function monthSpend(): Promise<number> {
  return (await repo.listUsage(monthKey())).reduce((s, u) => s + u.costUsd, 0);
}

export class AiError extends Error {}

async function guard(settings: Settings, feature: 'ai_chat' | 'ai_summary') {
  if (!can(feature)) throw new AiError('Tu plan no incluye esta función.');
  const spent = await monthSpend();
  if (spent >= settings.monthlyCapUsd) {
    throw new AiError(`Llegaste al tope mensual de $${settings.monthlyCapUsd.toFixed(2)}. Puedes subirlo en Ajustes o esperar al próximo mes.`);
  }
}

async function post<T>(route: string, settings: Settings, body: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api/${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-access-code': settings.accessCode },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiError('Sin conexión a internet.');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new AiError(j.error ?? `Error del servidor (${r.status})`);
  return j as T;
}

async function record(kind: 'chat' | 'summary', model: string, usage: { inputTokens: number; outputTokens: number }) {
  const cost = costUsd(model, usage.inputTokens, usage.outputTokens);
  await repo.addUsage({ id: uid(), month: monthKey(), at: Date.now(), kind, model, ...usage, costUsd: cost });
  return cost;
}

export function bookToContext(b: Book): string {
  return [
    `Título: ${b.title}`, `Autor: ${b.author}`, `Descripción: ${b.description}`, '',
    ...b.ideas.flatMap((i, n) => [`IDEA ${n + 1}: ${i.title}`, i.text, ...(i.defense ? [`Cómo detectarlo y defenderte: ${i.defense}`] : []), '']),
    `Frase para recordar: ${b.quote}`, 'Cómo aplicarlo:', ...b.apply.map((a) => `- ${a}`),
  ].join('\n');
}

export async function askBook(settings: Settings, book: Book, history: ChatMessage[]): Promise<{ text: string; cost: number }> {
  await guard(settings, 'ai_chat');
  const res = await post<{ text: string; model: string; usage: { inputTokens: number; outputTokens: number } }>('chat', settings, {
    model: settings.chatModel,
    profile: settings.profile,
    bookContext: bookToContext(book),
    messages: history.map(({ role, content }) => ({ role, content })),
  });
  const cost = await record('chat', res.model || settings.chatModel, res.usage);
  return { text: res.text, cost };
}

function slugify(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join('-').slice(0, 40);
}

export async function generateSummary(settings: Settings, request: string): Promise<{ book: Book; cost: number }> {
  await guard(settings, 'ai_summary');
  const res = await post<{ book: Omit<Book, 'id' | 'source'>; model: string; usage: { inputTokens: number; outputTokens: number } }>('summary', settings, {
    model: settings.summaryModel, profile: settings.profile, request,
  });
  const cost = await record('summary', res.model || settings.summaryModel, res.usage);
  const book: Book = { ...res.book, id: `ia-${slugify(res.book.title)}-${uid().slice(0, 5)}`, source: 'ai', createdAt: Date.now() };
  await repo.saveUserBook(book);
  return { book, cost };
}
