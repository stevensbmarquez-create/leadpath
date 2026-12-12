import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { allBooks } from '../data/catalog';
import { repo } from '../data';
import { CATEGORIES } from '../data/categories';
import { BookCard } from '../components/BookCard';
import { Icon } from '../components/Icon';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Library() {
  const { tick } = useApp();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? 'todas';
  const [q, setQ] = useState('');
  const data = useAsync(async () => ({ books: await allBooks(), progress: await repo.listProgress() }), [tick]);
  if (!data) return null;

  const list = data.books.filter((b) =>
    (cat === 'todas' || (cat === 'ia' ? b.source === 'ai' : b.category === cat)) &&
    (!q || norm(`${b.title} ${b.author}`).includes(norm(q))));
  const prog = (id: string) => {
    const p = data.progress.find((x) => x.bookId === id);
    const b = data.books.find((x) => x.id === id)!;
    return p ? p.readIdeas.length / b.ideas.length : 0;
  };
  const chips = [{ id: 'todas', name: 'Todas' }, ...CATEGORIES, ...(data.books.some((b) => b.source === 'ai') ? [{ id: 'ia', name: 'Generados por IA' }] : [])];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Biblioteca</h1>
      <label className="relative block">
        <Icon name="search" className="absolute left-3 top-3 size-5 text-slate-400" />
        <input className="input pl-10" placeholder="Buscar título o autor" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {chips.map((c) => (
          <button key={c.id} onClick={() => setParams(c.id === 'todas' ? {} : { cat: c.id }, { replace: true })}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${cat === c.id ? 'bg-teal-700 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((b) => <BookCard key={b.id} book={b} progress={prog(b.id)} />)}
        {list.length === 0 && <p className="py-8 text-center text-slate-500">No hay resúmenes aquí todavía.</p>}
      </div>
    </div>
  );
}
