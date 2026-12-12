import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { habitStats } from '../lib/habits';
import { addDays, dayKey, prettyDay } from '../lib/dates';
import { allBooks } from '../data/catalog';
import { repo } from '../data';
import { Icon } from '../components/Icon';

export default function Progress() {
  const { settings, update, tick } = useApp();
  const goal = settings.dailyGoal;
  const data = useAsync(async () => {
    const [stats, books, progress] = await Promise.all([habitStats(goal), allBooks(), repo.listProgress()]);
    const finished = progress.filter((p) => {
      const b = books.find((x) => x.id === p.bookId);
      return b && p.readIdeas.length >= b.ideas.length;
    }).length;
    const totalIdeas = stats.history.reduce((n, d) => n + d.ideas.length, 0);
    return { stats, finished, totalIdeas, titles: new Map(books.map((b) => [b.id, b.title])) };
  }, [tick, goal]);
  if (!data) return null;
  const { stats } = data;
  const counts = new Map(stats.history.map((d) => [d.date, d.ideas.length]));
  const today = dayKey();
  const days = Array.from({ length: 35 }, (_, i) => addDays(today, i - 34));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Progreso</h1>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Racha actual" value={stats.streak} icon />
        <Stat label="Mejor racha" value={stats.bestStreak} />
        <Stat label="Hoy" value={`${stats.todayCount}/${goal}`} />
        <Stat label="Ideas leídas" value={data.totalIdeas} />
        <Stat label="Libros terminados" value={data.finished} />
        <Stat label="Días activos" value={stats.history.filter((d) => d.ideas.length).length} />
      </div>

      <section className="card p-4">
        <h2 className="font-semibold">Meta diaria</h2>
        <p className="text-sm text-slate-500">¿Cuántas ideas quieres leer o escuchar por día?</p>
        <div className="mt-3 flex items-center gap-3">
          <button className="btn-ghost size-11 !p-0 text-xl" onClick={() => update({ dailyGoal: Math.max(1, goal - 1) })}>−</button>
          <span className="w-24 text-center text-2xl font-bold">{goal} <span className="text-sm font-normal">ideas</span></span>
          <button className="btn-ghost size-11 !p-0 text-xl" onClick={() => update({ dailyGoal: Math.min(20, goal + 1) })}>+</button>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="mb-3 font-semibold">Últimas 5 semanas</h2>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d) => {
            const n = counts.get(d) ?? 0;
            const cls = n >= goal ? 'bg-teal-600 text-white' : n > 0 ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-100 dark:bg-slate-800';
            return (
              <div key={d} title={`${prettyDay(d)}: ${n} ideas`}
                className={`grid aspect-square place-items-center rounded-md text-[11px] ${cls} ${d === today ? 'ring-2 ring-orange-500' : ''}`}>
                {Number(d.slice(8))}
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500">Verde intenso: meta cumplida · claro: algo de lectura · borde naranja: hoy.</p>
      </section>

      <section>
        <h2 className="mb-2 font-semibold">Historial</h2>
        <ul className="space-y-2">
          {stats.history.filter((d) => d.ideas.length).slice(0, 30).map((d) => {
            const books = [...new Set(d.ideas.map((k) => k.split(':')[0]))].map((id) => data.titles.get(id) ?? id);
            return (
              <li key={d.date} className="card flex items-center justify-between gap-3 p-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium capitalize">{prettyDay(d.date)}</p>
                  <p className="truncate text-slate-500">{books.join(' · ')}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${d.ideas.length >= goal ? 'bg-teal-600 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>
                  {d.ideas.length} ideas
                </span>
              </li>
            );
          })}
          {stats.history.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">Aún no hay lecturas. Cada idea que termines (tocando «Siguiente» o escuchándola completa) suma a tu meta.</p>}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number | string; icon?: boolean }) {
  return (
    <div className="card p-3">
      <p className="flex items-center justify-center gap-1 text-2xl font-bold">
        {icon && <Icon name="flame" className="size-5 text-orange-500" filled />}{value}
      </p>
      <p className="text-[11px] text-slate-500">{label}</p>
    </div>
  );
}
