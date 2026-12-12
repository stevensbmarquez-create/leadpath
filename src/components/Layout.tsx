import { NavLink, Outlet, Link } from 'react-router-dom';
import { Icon } from './Icon';

const TABS = [
  { to: '/', label: 'Hoy', icon: 'home' },
  { to: '/biblioteca', label: 'Biblioteca', icon: 'book' },
  { to: '/crear', label: 'Crear', icon: 'sparkles' },
  { to: '/favoritos', label: 'Guardado', icon: 'heart' },
  { to: '/progreso', label: 'Progreso', icon: 'chart' },
];

export function Layout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-stone-50/90 px-4 py-3 backdrop-blur dark:bg-slate-950/90">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <img src="/icon.svg" alt="" className="size-7" /> LeadPath
        </Link>
        <Link to="/ajustes" aria-label="Ajustes" className="rounded-full p-2 hover:bg-slate-200 dark:hover:bg-slate-800">
          <Icon name="gear" />
        </Link>
      </header>
      <main className="flex-1 px-4 pb-28">
        <Outlet />
      </main>
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] ${isActive ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500'}`}>
              <Icon name={t.icon} className="size-6" />
              {t.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
