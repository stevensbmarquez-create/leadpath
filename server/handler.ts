/**
 * Lógica del servidor de LeadPath (intermediario con la API de Anthropic).
 * La clave ANTHROPIC_API_KEY vive SOLO aquí (variables de entorno de Vercel);
 * el navegador nunca la ve.
 *
 * Rutas:  GET  /api/status   → ¿hay clave configurada?
 *         POST /api/chat     → "Preguntarle al libro" (modelo económico)
 *         POST /api/summary  → "Resumen a pedido" (modelo más capaz)
 */
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

type Out = { status: number; body: unknown };
const MODEL_RE = /^claude-[a-z0-9.-]{3,60}$/;
const CATEGORIES = ['liderazgo', 'productividad', 'comunicacion', 'persuasion', 'finanzas', 'habitos', 'seguridad'] as const;
// Modelos que aceptan el respaldo automático del servidor ante un rechazo.
const SUPPORTS_FALLBACK = /^claude-(sonnet-5-5|opus-5-5|opus-5|fable-5-[12])$/;

const err = (status: number, message: string): Out => ({ status, body: { error: message } });

export async function handleApi(route: string, method: string, raw: string, headers: Record<string, unknown>): Promise<Out> {
  const key = process.env.ANTHROPIC_API_KEY;
  const access = process.env.APP_ACCESS_CODE;

  if (route === 'status') {
    return { status: 200, body: { configured: Boolean(key), accessRequired: Boolean(access) } };
  }
  if (method !== 'POST') return err(405, 'Método no permitido');
  if (!key) return err(503, 'La IA no está configurada en el servidor (falta ANTHROPIC_API_KEY).');
  if (access && headers['x-access-code'] !== access) return err(401, 'Código de acceso incorrecto. Revísalo en Ajustes.');

  let body: Record<string, any>;
  try { body = JSON.parse(raw || '{}'); } catch { return err(400, 'JSON inválido'); }
  if (!MODEL_RE.test(String(body.model ?? ''))) return err(400, 'Modelo inválido');

  const client = new Anthropic({ apiKey: key });
  try {
    if (route === 'chat') return await chat(client, body);
    if (route === 'summary') return await summary(client, body);
    return err(404, 'Ruta no encontrada');
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return err(502, 'La clave de API no es válida. Revísala en Vercel.');
    if (e instanceof Anthropic.NotFoundError) return err(400, `El modelo «${body.model}» no existe. Revísalo en Ajustes.`);
    if (e instanceof Anthropic.RateLimitError) return err(429, 'Demasiadas solicitudes o sin saldo. Espera un momento o revisa tu saldo en console.anthropic.com.');
    if (e instanceof Anthropic.BadRequestError) return err(400, `Solicitud rechazada por la API: ${e.message}`);
    if (e instanceof Anthropic.APIError) return err(502, `Error de la API (${e.status}): ${e.message}`);
    return err(500, (e as Error).message || 'Error desconocido');
  }
}

const usageOf = (u: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }) => ({
  inputTokens: u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0),
  outputTokens: u.output_tokens,
});

// ---------- Preguntarle al libro ----------
async function chat(client: Anthropic, body: Record<string, any>): Promise<Out> {
  const book = String(body.bookContext ?? '').slice(0, 30000);
  const profile = String(body.profile ?? '').slice(0, 1500);
  const msgs = (Array.isArray(body.messages) ? body.messages : [])
    .slice(-12)
    .filter((m: any) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m: any) => ({ role: m.role as 'user' | 'assistant', content: m.content.slice(0, 4000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return err(400, 'Falta la pregunta');

  const system =
    'Eres el asistente de LeadPath, una app de resúmenes de libros en español. Respondes preguntas sobre UN libro, ' +
    'usando como base el resumen que aparece abajo. Reglas:\n' +
    '- Responde en español neutro, claro y práctico. Máximo unas 250 palabras salvo que pidan más.\n' +
    '- Adapta los ejemplos al perfil del usuario.\n' +
    '- Si algo no está en el resumen, dilo y responde con conocimiento general, aclarando que no viene del resumen.\n' +
    '- No inventes citas textuales del libro.\n' +
    '- Si te preguntan cómo manipular o dañar a alguien, reorienta hacia cómo detectar y defenderse de esa táctica.\n' +
    '- Usa listas cortas cuando ayuden. No uses tablas.\n\n' +
    `PERFIL DEL USUARIO:\n${profile || '(sin perfil)'}\n\nRESUMEN DEL LIBRO:\n${book}`;

  const res = await client.messages.create({
    model: body.model,
    max_tokens: 1500,
    system,
    messages: msgs,
    output_config: { effort: 'low' },
  });
  if (res.stop_reason === 'refusal') return err(422, 'El modelo no pudo responder a esta pregunta. Intenta formularla de otra manera.');
  const text = res.content.filter((c) => c.type === 'text').map((c) => (c as Anthropic.TextBlock).text).join('\n').trim();
  return { status: 200, body: { text, model: res.model, usage: usageOf(res.usage) } };
}

// ---------- Resumen a pedido ----------
const SummarySchema = z.object({
  title: z.string(),
  author: z.string(),
  category: z.enum(CATEGORIES),
  minutes: z.number(),
  description: z.string(),
  ideas: z.array(z.object({
    title: z.string(),
    text: z.string(),
    defense: z.string(),
  })),
  quote: z.string(),
  apply: z.array(z.string()),
  known: z.boolean(),
});

async function summary(client: Anthropic, body: Record<string, any>): Promise<Out> {
  const request = String(body.request ?? '').trim().slice(0, 200);
  if (request.length < 2) return err(400, 'Escribe el título del libro');
  const profile = String(body.profile ?? '').slice(0, 1500);

  const prompt =
    `Escribe un resumen original en español del libro: «${request}».\n\n` +
    'Formato y reglas:\n' +
    '- title y author: el título como se conoce en español y su autor real.\n' +
    `- category: la que mejor encaje entre ${CATEGORIES.join(', ')}.\n` +
    '- minutes: minutos estimados de lectura del resumen (entre 10 y 20).\n' +
    '- description: 1–2 frases sobre de qué trata el libro.\n' +
    '- ideas: entre 5 y 7 ideas clave. Cada una con un título breve y un texto de 150 a 250 palabras, ' +
    'separado en 2–3 párrafos con una línea en blanco (\\n\\n). Explica la idea con tus propias palabras y con ejemplos prácticos.\n' +
    '- defense: SOLO si el libro trata de poder, manipulación, persuasión o psicología oscura, escribe en cada idea ' +
    '80–120 palabras de "cómo detectarlo y defenderte". En cualquier otro libro deja defense como cadena vacía "".\n' +
    '- quote: una "frase para recordar" escrita por ti (no una cita del libro).\n' +
    '- apply: 4–6 pasos concretos de "cómo aplicarlo"; al menos uno adaptado a este perfil: ' + (profile || 'lector general') + '\n' +
    '- No copies texto del libro. Como máximo una cita textual corta en todo el resumen.\n' +
    '- known: true si conoces bien este libro; false si no estás seguro de que exista o de su contenido. ' +
    'Si es false, escribe igual el resumen con lo que sea razonable, pero acláralo en description.';

  const fallback = SUPPORTS_FALLBACK.test(body.model)
    ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
    : {};

  const res = await client.beta.messages.parse({
    model: body.model,
    max_tokens: 16000,
    messages: [{ role: 'user', content: prompt }],
    output_config: { effort: 'medium', format: betaZodOutputFormat(SummarySchema) },
    ...fallback,
  });
  if (res.stop_reason === 'refusal') return err(422, 'El modelo no pudo generar este resumen.');
  if (res.stop_reason === 'max_tokens') return err(502, 'La respuesta salió incompleta. Intenta de nuevo.');
  const out = res.parsed_output;
  if (!out || out.ideas.length < 3) return err(502, 'La respuesta no tuvo el formato esperado. Intenta de nuevo.');

  const book = {
    title: out.title, author: out.author, category: out.category,
    minutes: Math.round(Math.min(30, Math.max(5, out.minutes))),
    description: out.known ? out.description : `⚠️ La IA no está segura de conocer este libro. ${out.description}`,
    ideas: out.ideas.slice(0, 7).map((i) => (i.defense.trim() ? i : { title: i.title, text: i.text })),
    quote: out.quote, apply: out.apply,
  };
  return { status: 200, body: { book, model: res.model, usage: usageOf(res.usage) } };
}
