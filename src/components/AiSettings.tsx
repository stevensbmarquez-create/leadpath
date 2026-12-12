import { useState } from 'react';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { useAiStatus } from '../hooks/useAi';
import { monthSpend } from '../ai/client';
import { fmtUsd } from '../ai/pricing';
import { repo } from '../data';
import { monthKey } from '../lib/dates';
import { DEFAULT_PROFILE, DEFAULT_SETTINGS } from '../data/defaults';
import { Section, Row } from '../pages/Settings';

export function AiSettings() {
  const { settings, update, tick } = useApp();
  const status = useAiStatus();
  const [showCode, setShowCode] = useState(false);
  const usage = useAsync(async () => ({ spent: await monthSpend(), list: await repo.listUsage(monthKey()) }), [tick]);
  const spent = usage?.spent ?? 0;
  const pct = Math.min(100, (spent / Math.max(0.01, settings.monthlyCapUsd)) * 100);

  return (
    <>
      <Section title="Tu perfil">
        <p className="text-sm text-slate-500">El chat «Preguntarle al libro» usa este texto para darte respuestas prácticas.</p>
        <textarea className="input min-h-32 text-sm" value={settings.profile} onChange={(e) => update({ profile: e.target.value })} />
        <button className="text-sm text-teal-700 underline dark:text-teal-400" onClick={() => update({ profile: DEFAULT_PROFILE })}>Restaurar perfil inicial</button>
      </Section>

      <Section title="Inteligencia artificial">
        <p className="text-sm">
          Estado del servidor:{' '}
          {!status ? '…' : !status.online ? <b className="text-slate-500">sin conexión</b>
            : status.configured ? <b className="text-teal-700 dark:text-teal-400">clave configurada ✓</b>
            : <b className="text-amber-700">sin clave (IA desactivada)</b>}
        </p>
        <Row label="Código de acceso (el mismo que pusiste en Vercel como APP_ACCESS_CODE)">
          <div className="flex gap-2">
            <input className="input" type={showCode ? 'text' : 'password'} autoComplete="off" value={settings.accessCode} onChange={(e) => update({ accessCode: e.target.value })} />
            <button className="btn-ghost" onClick={() => setShowCode(!showCode)}>{showCode ? 'Ocultar' : 'Ver'}</button>
          </div>
        </Row>
        <Row label="Modelo para el chat (económico)">
          <input className="input font-mono text-sm" value={settings.chatModel} onChange={(e) => update({ chatModel: e.target.value.trim() })} />
        </Row>
        <Row label="Modelo para resúmenes (más capaz)">
          <input className="input font-mono text-sm" value={settings.summaryModel} onChange={(e) => update({ summaryModel: e.target.value.trim() })} />
        </Row>
        <button className="text-sm text-teal-700 underline dark:text-teal-400"
          onClick={() => update({ chatModel: DEFAULT_SETTINGS.chatModel, summaryModel: DEFAULT_SETTINGS.summaryModel })}>Usar modelos recomendados</button>
      </Section>

      <Section title="Control de gasto">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-slate-500">Gasto aproximado este mes</p>
            <p className="text-3xl font-bold">{fmtUsd(spent)}</p>
          </div>
          <p className="text-sm text-slate-500">de ${settings.monthlyCapUsd.toFixed(2)}</p>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className={`h-full ${pct >= 100 ? 'bg-rose-600' : pct > 75 ? 'bg-amber-500' : 'bg-teal-600'}`} style={{ width: `${pct}%` }} />
        </div>
        {pct >= 100 && <p className="text-sm font-medium text-rose-600">Tope alcanzado: las funciones con IA están bloqueadas hasta el próximo mes o hasta que subas el tope.</p>}
        <Row label="Tope mensual (USD)">
          <input className="input" type="number" min={0} step={0.5} value={settings.monthlyCapUsd}
            onChange={(e) => update({ monthlyCapUsd: Math.max(0, Number(e.target.value) || 0) })} />
        </Row>
        {usage && usage.list.length > 0 && (
          <p className="text-xs text-slate-500">
            {usage.list.filter((u) => u.kind === 'summary').length} resúmenes · {usage.list.filter((u) => u.kind === 'chat').length} mensajes de chat este mes.
          </p>
        )}
        <p className="text-xs text-slate-500">
          Es un cálculo aproximado hecho en este teléfono. Como segunda protección, pon también un límite de gasto en console.anthropic.com (ver la guía).
        </p>
      </Section>
    </>
  );
}
