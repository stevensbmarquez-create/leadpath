import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { useAiStatus } from '../hooks/useAi';
import { getBook } from '../data/catalog';
import { repo } from '../data';
import { AiNotice, aiReady } from '../components/AiNotice';
import { AiError, askBook } from '../ai/client';
import { Icon } from '../components/Icon';
import type { ChatMessage } from '../types';

const SUGGESTIONS = [
  '¿Cómo aplico esto con mi equipo de agentes esta semana?',
  'Dame un ejemplo práctico para un turno difícil.',
  '¿Cuál es la idea más útil para mis estudios de prevención de riesgos?',
];

/** Texto simple con **negritas** y listas, sin HTML peligroso. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g).map((p, j) =>
          p.startsWith('**') && p.endsWith('**') ? <b key={j}>{p.slice(2, -2)}</b> : <span key={j}>{p.replace(/^#+\s*/, '')}</span>);
        return line.trim() ? <p key={i} className="mb-1.5 last:mb-0">{parts}</p> : null;
      })}
    </>
  );
}

export default function Chat() {
  const { id = '' } = useParams();
  const { settings } = useApp();
  const status = useAiStatus();
  const book = useAsync(() => getBook(id), [id]);
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const ready = aiReady(status, settings.accessCode);

  useEffect(() => { repo.getChat(id).then(setMsgs); }, [id]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  const send = async (text: string) => {
    if (!book || !text.trim() || busy) return;
    const next: ChatMessage[] = [...msgs, { role: 'user', content: text.trim(), at: Date.now() }];
    setMsgs(next); setInput(''); setBusy(true); setError('');
    try {
      const { text: answer } = await askBook(settings, book, next);
      const done: ChatMessage[] = [...next, { role: 'assistant', content: answer, at: Date.now() }];
      setMsgs(done);
      await repo.saveChat(book.id, done);
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'No se pudo obtener respuesta.');
      setMsgs(msgs);
      setInput(text);
    } finally { setBusy(false); }
  };

  const clear = async () => {
    if (!confirm('¿Borrar esta conversación?')) return;
    setMsgs([]); await repo.saveChat(id, []);
  };

  if (!book) return null;
  return (
    <div className="mx-auto flex h-dvh max-w-xl flex-col">
      <header className="flex items-center gap-2 border-b border-slate-200 px-2 py-2 dark:border-slate-800">
        <Link to={`/libro/${id}`} aria-label="Volver" className="rounded-full p-2"><Icon name="back" /></Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-slate-500">Preguntarle al libro</p>
          <p className="truncate font-semibold">{book.title}</p>
        </div>
        {msgs.length > 0 && <button onClick={clear} aria-label="Borrar conversación" className="rounded-full p-2 text-slate-500"><Icon name="trash" className="size-5" /></button>}
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <AiNotice status={status} accessCode={settings.accessCode} />
        {msgs.length === 0 && ready && (
          <div className="space-y-2">
            <p className="text-sm text-slate-500">Las respuestas usan el resumen como base y se adaptan a tu perfil (Ajustes). Prueba con:</p>
            {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="card block w-full p-3 text-left text-sm">{s}</button>)}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${m.role === 'user' ? 'ml-auto bg-teal-700 text-white' : 'card'}`}>
            {m.role === 'assistant' ? <Rich text={m.content} /> : m.content}
          </div>
        ))}
        {busy && <div className="card w-24 animate-pulse px-4 py-2.5 text-center">• • •</div>}
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div ref={endRef} />
      </div>

      <form className="pb-safe flex gap-2 border-t border-slate-200 p-3 dark:border-slate-800" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
        <input className="input" placeholder={ready ? 'Escribe tu pregunta…' : 'Función desactivada'} disabled={!ready || busy} value={input} onChange={(e) => setInput(e.target.value)} />
        <button aria-label="Enviar" className="btn-primary !px-3" disabled={!ready || busy || !input.trim()}><Icon name="send" className="size-5" /></button>
      </form>
    </div>
  );
}
