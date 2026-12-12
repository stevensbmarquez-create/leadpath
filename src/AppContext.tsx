import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { repo } from './data';
import { DEFAULT_SETTINGS } from './data/defaults';
import type { Settings } from './types';

interface Ctx {
  settings: Settings;
  ready: boolean;
  update: (patch: Partial<Settings>) => Promise<void>;
  /** Cambia cada vez que algo se guarda, para refrescar pantallas. */
  tick: number;
  bump: () => void;
}

const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

function applyTheme(mode: Settings['theme']) {
  const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0b1220' : '#0f766e');
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    repo.getSettings().then((s) => { setSettings(s); setReady(true); });
  }, []);

  useEffect(() => {
    applyTheme(settings.theme);
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const fn = () => applyTheme(settings.theme);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [settings.theme]);

  const update = useCallback(async (patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void repo.saveSettings(next);
      return next;
    });
  }, []);

  const bump = useCallback(() => setTick((t) => t + 1), []);

  return <AppCtx.Provider value={{ settings, ready, update, tick, bump }}>{children}</AppCtx.Provider>;
}
