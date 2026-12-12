import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../AppContext';
import { repo } from '../data';
import { RATES, loadVoices, speechSupported } from '../lib/speech';
import { currentPlan } from '../plans/plans';
import { AiSettings } from '../components/AiSettings';
import type { ThemeMode } from '../types';

export default function SettingsPage() {
  const { settings, update } = useApp();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { loadVoices().then(setVoices); }, []);

  const testVoice = () => {
    if (!speechSupported()) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('Hola, soy la voz de LeadPath. Así sonarán tus resúmenes.');
    const v = voices.find((x) => x.voiceURI === settings.voiceURI) ?? voices[0];
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'es-US';
    u.rate = settings.rate;
    speechSynthesis.speak(u);
  };

  const exportData = async () => {
    const data = await repo.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `leadpath-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  const importData = async (f: File) => {
    try {
      await repo.importAll(JSON.parse(await f.text()));
      alert('Datos restaurados. La app se recargará.');
      location.reload();
    } catch (e) { alert((e as Error).message); }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Ajustes</h1>

      <Section title="Apariencia">
        <Row label="Tema">
          <select className="input !w-auto" value={settings.theme} onChange={(e) => update({ theme: e.target.value as ThemeMode })}>
            <option value="system">Automático</option><option value="light">Claro</option><option value="dark">Oscuro</option>
          </select>
        </Row>
        <Row label={`Tamaño de letra: ${settings.fontSize}px`}>
          <input type="range" min={14} max={30} step={1} value={settings.fontSize} onChange={(e) => update({ fontSize: Number(e.target.value) })} />
        </Row>
      </Section>

      <Section title="Audio">
        {!speechSupported() && <p className="text-sm text-rose-600">Este navegador no permite lectura en voz alta.</p>}
        <Row label="Voz">
          <select className="input" value={settings.voiceURI ?? ''} onChange={(e) => update({ voiceURI: e.target.value || null })}>
            <option value="">Automática (español)</option>
            {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
          </select>
        </Row>
        <Row label="Velocidad">
          <div className="flex flex-wrap gap-1">
            {RATES.map((r) => (
              <button key={r} onClick={() => update({ rate: r })}
                className={`rounded-lg px-2.5 py-1.5 text-sm ${settings.rate === r ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>{r}x</button>
            ))}
          </div>
        </Row>
        <button onClick={testVoice} className="btn-ghost w-full">Probar voz</button>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 size-5 accent-teal-700" checked={settings.keepScreenOn} onChange={(e) => update({ keepScreenOn: e.target.checked })} />
          <span><b>Mantener pantalla encendida mientras escuchas.</b> En Android, la voz del navegador se detiene si la pantalla se apaga. Con esta opción la pantalla no se apaga sola durante el audio (puedes bajar el brillo).</span>
        </label>
        {voices.length === 0 && speechSupported() && (
          <p className="text-xs text-slate-500">No se encontraron voces en español. En Android: Ajustes → Sistema → Idioma → Salida de texto a voz → instala «Español» en Speech Services de Google.</p>
        )}
      </Section>

      <AiSettings />

      <Section title="Tus datos">
        <p className="text-sm text-slate-500">Todo se guarda solo en este teléfono. Haz una copia de vez en cuando.</p>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={exportData}>Exportar copia</button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>Restaurar copia</button>
        </div>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
      </Section>

      <p className="text-center text-xs text-slate-400">LeadPath 0.1 · Plan: {currentPlan().name}</p>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card space-y-3 p-4">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}
export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-slate-600 dark:text-slate-400">{label}</p>
      {children}
    </div>
  );
}
