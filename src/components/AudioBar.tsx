import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext';
import { flatSentences, type Block } from '../lib/segments';
import { RATES, loadVoices, speechSupported } from '../lib/speech';
import { Icon } from './Icon';

interface Props {
  blocks: Block[];
  autoPlay: boolean;
  title?: string;
  onActive: (i: number) => void;
  onEnd: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onPlayingChange?: (playing: boolean) => void;
}

/**
 * Lee la página frase por frase. Leer por frases (en lugar de todo el texto
 * de una vez) evita que Chrome en Android corte el audio a los ~15 segundos
 * y permite resaltar exactamente la frase que se está leyendo.
 */
export function AudioBar({ blocks, autoPlay, title, onActive, onEnd, onPrev, onNext, onPlayingChange }: Props) {
  const { settings, update } = useApp();
  const sentences = flatSentences(blocks);
  const [playing, setPlaying] = useState(false);
  const [interrupted, setInterrupted] = useState(false);
  const idx = useRef(0);
  const session = useRef(0); // invalida callbacks de lecturas anteriores
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const wake = useRef<WakeLockSentinel | null>(null);
  const playingRef = useRef(false);
  const rateRef = useRef(settings.rate);
  rateRef.current = settings.rate;

  const setPlay = (v: boolean) => { playingRef.current = v; setPlaying(v); onPlayingChange?.(v); };

  async function lockScreen(on: boolean) {
    try {
      if (on && settings.keepScreenOn && 'wakeLock' in navigator && !wake.current) {
        wake.current = await navigator.wakeLock.request('screen');
        wake.current.addEventListener('release', () => { wake.current = null; });
      } else if (!on && wake.current) {
        await wake.current.release();
        wake.current = null;
      }
    } catch { /* el navegador no lo permite: no pasa nada */ }
  }

  function speakFrom(i: number) {
    if (!speechSupported()) return;
    const my = ++session.current;
    speechSynthesis.cancel();
    if (i >= sentences.length) { stop(); onEnd(); return; }
    idx.current = i;
    onActive(i);
    document.querySelector(`[data-s="${i}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const u = new SpeechSynthesisUtterance(sentences[i].text);
    const voice = voices.current.find((v) => v.voiceURI === settings.voiceURI) ?? voices.current[0];
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'es-US';
    u.rate = rateRef.current;
    u.onend = () => { if (my === session.current && playingRef.current) speakFrom(i + 1); };
    u.onerror = (e) => {
      if (my !== session.current) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      setPlay(false);
    };
    // Pequeña pausa tras cancel(): en Android a veces se pierde el primer speak().
    setTimeout(() => { if (my === session.current) speechSynthesis.speak(u); }, 60);
  }

  function play() {
    setInterrupted(false);
    setPlay(true);
    void lockScreen(true);
    speakFrom(idx.current);
  }
  function pause() {
    session.current++;
    speechSynthesis.cancel(); // pause() no es confiable en Android; reanudamos desde la frase actual
    setPlay(false);
    void lockScreen(false);
  }
  function stop() {
    session.current++;
    if (speechSupported()) speechSynthesis.cancel();
    setPlay(false);
    onActive(-1);
    void lockScreen(false);
  }

  useEffect(() => {
    let alive = true;
    loadVoices().then((v) => {
      voices.current = v;
      if (alive && autoPlay) play();
    });
    // Si la pantalla se apaga o cambias de app, Android suele detener la voz.
    const onVis = () => {
      if (document.visibilityState === 'visible' && playingRef.current) {
        if (!speechSynthesis.speaking) { setInterrupted(true); setPlay(false); }
        void lockScreen(true);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: title ?? 'LeadPath', artist: 'LeadPath' });
      navigator.mediaSession.setActionHandler('play', () => play());
      navigator.mediaSession.setActionHandler('pause', () => pause());
      if (onNext) navigator.mediaSession.setActionHandler('nexttrack', onNext);
      if (onPrev) navigator.mediaSession.setActionHandler('previoustrack', onPrev);
    }
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVis);
      session.current++;
      if (speechSupported()) speechSynthesis.cancel();
      void lockScreen(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!speechSupported()) {
    return <p className="text-center text-xs text-slate-500">Este navegador no permite leer en voz alta.</p>;
  }

  const cycleRate = () => {
    const next = RATES[(RATES.indexOf(settings.rate) + 1) % RATES.length] ?? 1;
    void update({ rate: next });
    rateRef.current = next;
    if (playingRef.current) speakFrom(idx.current);
  };

  return (
    <div>
      {interrupted && (
        <div className="mb-2 rounded-xl bg-amber-100 p-2 text-xs text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
          El audio se detuvo porque la pantalla se apagó o cambiaste de app (limitación de Android).
          Toca ▶ para continuar. Consejo: activa «Mantener pantalla encendida» en Ajustes.
        </div>
      )}
      <div className="flex items-center justify-between gap-2">
        <button onClick={cycleRate} className="w-14 rounded-lg bg-slate-100 py-2 text-sm font-semibold dark:bg-slate-800" aria-label="Velocidad">
          {settings.rate}x
        </button>
        <button onClick={onPrev} disabled={!onPrev} aria-label="Idea anterior" className="rounded-full p-2 disabled:opacity-30">
          <Icon name="skipPrev" className="size-6" filled />
        </button>
        <button onClick={playing ? pause : play} aria-label={playing ? 'Pausar' : 'Escuchar'}
          className="grid size-12 place-items-center rounded-full bg-teal-700 text-white shadow">
          <Icon name={playing ? 'pause' : 'play'} className="size-6" filled />
        </button>
        <button onClick={onNext} disabled={!onNext} aria-label="Idea siguiente" className="rounded-full p-2 disabled:opacity-30">
          <Icon name="skipNext" className="size-6" filled />
        </button>
        <button onClick={stop} aria-label="Detener" className="w-14 rounded-lg py-2 text-slate-500">
          <Icon name="stop" className="mx-auto size-5" />
        </button>
      </div>
    </div>
  );
}
