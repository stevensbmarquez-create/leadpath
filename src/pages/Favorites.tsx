import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { allBooks } from '../data/catalog';
import { repo } from '../data';
import { BookCard } from '../components/BookCard';
import { Icon } from '../components/Icon';

export default function Favorites() {
  const { tick, bump } = useApp();
  const [tab, setTab] = useState<'libros' | 'frases'>('libros');
  const data = useAsync(async () => {
    const [books, favs, highlights] = await Promise.all([allBooks(), repo.listFavorites(), repo.listHighlights()]);
    return { favBooks: favs.map((id) => books.find((b) => b.id === id)).filter(Boolean) as typeof books, highlights };
  }, [tick]);
  if (!data) return null;

  const share = async (text: string, title: string) => {
    const t = `«${text}» — ${title}`;
    if (navigator.share) await navigator.share({ text: t }).catch(() => {});
    else { await navigator.clipboard.writeText(t); alert('Frase copiada'); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Guardado</h1>
      <div className="grid grid-cols-2 rounded-xl bg-slate-200 p-1 dark:bg-slate-800">
        {(['libros', 'frases'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-lg py-2 text-sm font-medium ${tab === t ? 'bg-white shadow dark:bg-slate-950' : ''}`}>
            {t === 'libros' ? `Favoritos (${data.favBooks.length})` : `Frases (${data.highlights.length})`}
          </button>
        ))}
      </div>

      {tab === 'libros' && (
        <div className="space-y-3">
          {data.favBooks.map((b) => <BookCard key={b.id} book={b} />)}
          {data.favBooks.length === 0 && <Empty text="Toca ♡ Favorito en cualquier libro para guardarlo aquí." />}
        </div>
      )}

      {tab === 'frases' && (
        <div className="space-y-3">
          {data.highlights.map((h) => (
            <figure key={h.id} className="card p-4">
              <blockquote className="text-[17px] leading-relaxed">«{h.text}»</blockquote>
              <figcaption className="mt-2 flex items-center justify-between text-sm text-slate-500">
                <Link to={`/libro/${h.bookId}`} className="truncate underline-offset-2 hover:underline">{h.bookTitle}</Link>
                <span className="flex shrink-0 gap-1">
                  <button onClick={() => share(h.text, h.bookTitle)} className="rounded-lg px-2 py-1">Compartir</button>
                  <button aria-label="Borrar frase" onClick={async () => { await repo.deleteHighlight(h.id); bump(); }} className="rounded-lg p-1 text-rose-600">
                    <Icon name="trash" className="size-5" />
                  </button>
                </span>
              </figcaption>
            </figure>
          ))}
          {data.highlights.length === 0 && <Empty text="Mientras lees, selecciona un texto (mantén presionado) y toca «Destacar frase»." />}
        </div>
      )}
    </div>
  );
}

const Empty = ({ text }: { text: string }) => <p className="card p-6 text-center text-sm text-slate-500">{text}</p>;
