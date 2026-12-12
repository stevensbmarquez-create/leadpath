import { Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { allBooks } from '../data/catalog';
import { repo } from '../data';
import { habitStats } from '../lib/habits';
import { CATEGORIES } from '../data/categories';
import { BookCard } from '../components/BookCard';
import { Icon } from '../components/Icon';

export default function Home() {
  const { settings, tick } = useApp();
  const data = useAsync(async () => {
    const [books, progress, stats] = await Promise.all([allBooks(), repo.listProgress(), habitStats(settings.dailyGoal)]);
    const recent = progress
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((p) => ({ p, b: books.find((x) => x.id === p.bookId)! }))
      .filter((x) => x.b && x.p.readIdeas.length < x.b.ideas.length)
      .slice(0, 2);
    const readIds = new Set(progress.map((p) => p.bookId));
    const day = Math.floor(Date.now() / 864e5);
    const unread = books.filter((b) => !readIds.has(b.id));
    const pick = unread.length ? unread[day % unread.length] : books[day % books.length];
    return { books, recent, stats, pick };
  }, [tick, settings.dailyGoal]);

  if (!data) return null;
  const { stats, recent, pick } = data;
  const pct = Math.min(1, stats.todayCount / stats.goal);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="space-y-6">
      <section className="card flex items-center gap-4 p-4">
        <div className="relative size-20 shrink-0">
          <svg viewBox="0 0 36 36" className="size-20 -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="3.5" />
            <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-teal-600" strokeWidth="3.5"
              strokeDasharray={`${pct * 100} 100`} strokeLinecap="round" />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-lg font-bold">{stats.todayCount}/{stats.goal}</span>
        </div>
        <div>
          <p className="text-sm text-slate-500">{greet}</p>
          <p className="font-semibold">{pct >= 1 ? '¡Meta de hoy cumplida! 🎉' : `Te faltan ${stats.goal - stats.todayCount} ideas para tu meta`}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-orange-600">
            <Icon name="flame" className="size-4" filled /> Racha: {stats.streak} {stats.streak === 1 ? 'día' : 'días'}
          </p>
        </div>
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">Continuar leyendo</h2>
          <div className="space-y-3">
            {recent.map(({ b, p }) => (
              <BookCard key={b.id} book={b} progress={p.readIdeas.length / b.ideas.length} />
            ))}
          </div>
        </section>
      )}

      {pick && (
        <section>
          <h2 className="mb-2 text-lg font-bold">Recomendado para hoy</h2>
          <BookCard book={pick} />
          <Link to={`/libro/${pick.id}/leer?p=0`} className="btn-primary mt-3 w-full">Empezar · {pick.minutes} min</Link>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-lg font-bold">Categorías</h2>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/biblioteca?cat=${c.id}`} className={`${c.color} rounded-xl p-3 text-sm font-semibold text-white`}>
              <span className="text-xl">{c.emoji}</span><br />{c.name}
            </Link>
          ))}
        </div>
      </section>
      <p className="text-center text-xs text-slate-400">{data.books.length} resúmenes</p>
    </div>
  );
}
