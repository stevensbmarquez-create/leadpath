import { useEffect, useState, type DependencyList } from 'react';

/** Carga datos asíncronos y los vuelve a cargar cuando cambian las dependencias. */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList): T | undefined {
  const [v, setV] = useState<T>();
  useEffect(() => {
    let alive = true;
    fn().then((r) => alive && setV(r));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return v;
}
