import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { getBook, pageCount } from '../data/catalog';
import { repo } from '../data';
import { buildPage, type Block } from '../lib/segments';
import { markIdeaRead } from '../lib/habits';
import { uid } from '../lib/dates';
import { Icon } from '../components/Icon';
import { AiBadge } from '../components/AiBadge';
import { AudioBar } from '../components/AudioBar';

const BLOCK_CLASS: Record<Block['type'], string> = {
  title: 'text-[1.35em] font-bold leading-snug mb-4',
  p: '',
  defenseTitle: 'mt-6 mb-2 text-[0.8em] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-400',
  defense: 'border-l-4 border-rose-400 pl-3',
  quoteTitle: 'text-[0.8em] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400 mb-2',
  quote: 'text-[1.25em] font-semibold italic leading-snug',
  applyTitle: 'mt-8 mb-3 text-[1.2em] font-bold',
  apply: 'rounded-xl bg-white p-3 ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10',
};

export default function Reader() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const { settings, update, bump } = useApp();
  const book = useAsync(() => getBook(id), [id]);
  const page = Math.max(0, Number(params.get('p') ?? 0));
  const autoAudio = params.get('audio') === '1';
  const [active, setActive] = useState(-1);
  const [selection, setSelection] = useState('');
  const [toast, setToast] = useState('');
  const audioOn = useRef(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const total = book ? pageCount(book) : 1;
  const blocks = useMemo(() => (book ? buildPage(book, Math.min(page, total - 1)) : []), [book, page, total]);
  const isFinal = book ? page >= book.ideas.length : false;

  // Guardar en qué página va el usuario.
  useEffect(() => {
    if (!book) return;
    repo.getProgress(book.id).then((p) =>
      repo.saveProgress({ bookId: book.id, readIdeas: p?.readIdeas ?? [], lastIdea: page, updatedAt: Date.now() }));
    window.scrollTo({ top: 0 });
    setActive(-1);
  }, [book, page]);

  // Mostrar botón "Destacar" cuando se selecciona texto del resumen.
  useEffect(() => {
    const onSel = () => {
      const s = document.getSelection();
      const text = s?.toString().trim() ?? '';
      const inside = s?.anchorNode && contentRef.current?.contains(s.anchorNode);
      setSelection(inside && text.length > 3 ? text : '');
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);

  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 1800); };

  const saveHighlight = async (text: string) => {
    if (!book) return;
    await repo.addHighlight({ id: uid(), bookId: book.id, bookTitle: book.title, text, createdAt: Date.now() });
    document.getSelection()?.removeAllRanges();
    setSelection('');
    bump();
    flash('Frase guardada ⭐');
  };

  const goTo = useCallback((p: number, keepAudio = false) => {
    const next = new URLSearchParams({ p: String(p) });
    if (keepAudio) next.set('audio', '1');
    setParams(next, { replace: true });
  }, [setParams]);

  const next = useCallback(async (fromAudio = false) => {
    if (!book) return;
    if (page < book.ideas.length) { await markIdeaRead(book.id, page); bump(); }
    if (page < total - 1) goTo(page + 1, fromAudio);
  }, [book, page, total, goTo, bump]);

  const finish = async () => { nav(`/libro/${id}`); };

  if (!book) return null;
  const pct = ((page + 1) / total) * 100;

  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <header className="sticky top-0 z-20 bg-stone-50/95 backdrop-blur dark:bg-slate-950/95">
        <div className="flex items-center gap-1 px-2 py-2">
          <Link to={`/libro/${id}`} aria-label="Volver" className="rounded-full p-2"><Icon name="back" /></Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{book.title}</p>
            <p className="text-xs text-slate-500">{isFinal ? 'Cierre' : `Idea ${page + 1} de ${book.ideas.length}`}</p>
          </div>
          <button aria-label="Letra más pequeña" className="rounded-full px-2 py-1 text-sm font-bold"
            onClick={() => update({ fontSize: Math.max(14, settings.fontSize - 2) })}>A−</button>
          <button aria-label="Letra más grande" className="rounded-full px-2 py-1 text-lg font-bold"
            onClick={() => update({ fontSize: Math.min(30, settings.fontSize + 2) })}>A+</button>
          <button aria-label="Cambiar modo oscuro" className="rounded-full p-2"
            onClick={() => update({ theme: document.documentElement.classList.contains('dark') ? 'light' : 'dark' })}>
            <Icon name={document.documentElement.classList.contains('dark') ? 'sun' : 'moon'} className="size-5" />
          </button>
        </div>
        <div className="h-1 bg-slate-200 dark:bg-slate-800">
          <div className="h-full bg-teal-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <article ref={contentRef} className="reader px-5 pb-56 pt-6" style={{ fontSize: settings.fontSize }}>
        {book.source === 'ai' && page === 0 && <AiBadge className="mb-4" />}
        <div className={isFinal ? 'space-y-3' : ''}>
          {blocks.map((b, bi) => {
            const Tag = b.type === 'title' ? 'h1' : b.type.endsWith('Title') ? 'h2' : 'p';
            return (
              <Tag key={bi} className={BLOCK_CLASS[b.type]}>
                {b.sentences.map((s) => (
                  <span key={s.i} data-s={s.i} className={active === s.i ? 'speaking' : ''}>{s.text} </span>
                ))}
              </Tag>
            );
          })}
        </div>
        {isFinal && (
          <button onClick={() => saveHighlight(book.quote)} className="btn-ghost mt-2 text-sm">
            <Icon name="star" className="size-4" /> Guardar frase para recordar
          </button>
        )}
      </article>

      {selection && (
        <button onClick={() => saveHighlight(selection)}
          className="btn-primary fixed bottom-44 left-1/2 z-40 -translate-x-1/2 shadow-lg">
          <Icon name="star" className="size-5" filled /> Destacar frase
        </button>
      )}
      {toast && <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">{toast}</div>}

      <footer className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto max-w-xl space-y-2 px-4 py-3">
          <AudioBar key={`${id}-${page}`} blocks={blocks} autoPlay={autoAudio} title={book.title}
            onActive={setActive}
            onPlayingChange={(v) => { audioOn.current = v; }}
            onEnd={() => (isFinal ? undefined : next(true))}
            onPrev={page > 0 ? () => goTo(page - 1, true) : undefined}
            onNext={page < total - 1 ? () => next(true) : undefined} />
          <div className="flex gap-2">
            <button className="btn-ghost flex-1" disabled={page === 0} onClick={() => goTo(page - 1, audioOn.current)}>
              <Icon name="back" className="size-5" />Anterior
            </button>
            {isFinal
              ? <button className="btn-primary flex-1" onClick={finish}>Terminar ✓</button>
              : <button className="btn-primary flex-1" onClick={() => next(audioOn.current)}>Siguiente<Icon name="next" className="size-5" /></button>}
          </div>
        </div>
      </footer>
    </div>
  );
}
