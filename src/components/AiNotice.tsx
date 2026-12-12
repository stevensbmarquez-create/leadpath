import { Link } from 'react-router-dom';
import type { AiStatus } from '../ai/client';

/** Aviso cuando la IA no está disponible. El resto de la app funciona igual. */
export function AiNotice({ status, accessCode }: { status: AiStatus | undefined; accessCode: string }) {
  if (!status) return null;
  let msg: string;
  let toSettings = false;
  if (!status.online) msg = 'Sin conexión. Las funciones con IA necesitan internet; la lectura y el audio siguen funcionando.';
  else if (!status.configured) msg = 'Función desactivada: todavía no hay una clave de API configurada en el servidor. La app funciona completa sin ella; sigue la guía (paso «Clave de API») para activarla.';
  else if (status.accessRequired && !accessCode.trim()) { msg = 'Escribe tu código de acceso en Ajustes → Inteligencia artificial para activar esta función.'; toSettings = true; }
  else return null;
  return (
    <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-100 dark:ring-amber-800">
      🔒 {msg} {toSettings && <Link to="/ajustes" className="font-semibold underline">Ir a Ajustes</Link>}
    </div>
  );
}

export const aiReady = (s: AiStatus | undefined, accessCode: string) =>
  !!s && s.online && s.configured && (!s.accessRequired || accessCode.trim().length > 0);
