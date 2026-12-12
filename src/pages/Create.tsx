import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useAiStatus } from '../hooks/useAi';
import { AiNotice, aiReady } from '../components/AiNotice';
import { AiError, generateSummary } from '../ai/client';
import { fmtUsd } from '../ai/pricing';
import { useAsync } from '../hooks/useAsync';
import { repo } from '../data';
import { BookCard } from '../components/BookCard';
import { Icon } from '../components/Icon';

export default function Create() {
  const { settings, bump, tick } = useApp();
  const status = useAiStatus();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const mine = useAsync(() => repo.listUserBooks(), [tick]);
  const ready = aiReady(status, settings.accessCode);

  const go = async () => {
    setBusy(true); setError('');
    try {
      const { book, cost } = await generateSummary(settings, title.trim());
      bump();
      alert(`Resumen creado. Costo aproximado: ${fmtUsd(cost)}`);
      nav(`/libro/${book.id}`);
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'No se pudo generar el resumen. Intenta de nuevo.');
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Resumen a pedido</h1>
      <p className="text-slate-600 dark:text-slate-400">
        Escribe el título (y si quieres, el autor) de un libro. La IA creará un resumen con el mismo formato de la biblioteca.
      </p>
      <AiNotice status={status} accessCode={settings.accessCode} />

      <div className="card space-y-3 p-4">
        <input className="input" placeholder="Ej.: El monje que vendió su Ferrari – Robin Sharma" value={title}
          disabled={!ready || busy} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && title.trim().length > 1 && go()} />
        <button className="btn-primary w-full" disabled={!ready || busy || title.trim().length < 2} onClick={go}>
          <Icon name="sparkles" className="size-5" />{busy ? 'Escribiendo el resumen… (hasta 1 minuto)' : 'Generar resumen'}
        </button>
        {busy && <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full w-1/3 animate-pulse rounded-full bg-teal-600" /></div>}
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <p className="text-xs text-slate-500">
          Modelo: {settings.summaryModel} · costo típico: $0.05–0.15 por resumen. Los resúmenes generados llevan la etiqueta
          «Generado por IA – verificar datos», porque la IA puede equivocarse en detalles.
        </p>
      </div>

      {mine && mine.length > 0 && (
        <section>
          <h2 className="mb-2 font-semibold">Tus resúmenes generados</h2>
          <div className="space-y-3">{mine.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)).map((b) => <BookCard key={b.id} book={b} />)}</div>
        </section>
      )}
    </div>
  );
}
