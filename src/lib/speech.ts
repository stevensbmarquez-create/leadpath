/** Utilidades de voz (Web Speech API). */

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function spanishVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  const rank = (v: SpeechSynthesisVoice) =>
    (v.lang.toLowerCase().startsWith('es-us') || v.lang.toLowerCase().startsWith('es-419') ? 0
      : v.lang.toLowerCase().startsWith('es-mx') ? 1 : v.lang.toLowerCase().startsWith('es-es') ? 3 : 2)
    + (v.localService ? 0 : 0.5);
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es')).sort((a, b) => rank(a) - rank(b));
}

/** Espera a que el navegador cargue la lista de voces (en Android tarda un poco). */
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!speechSupported()) return resolve([]);
    const now = spanishVoices();
    if (now.length) return resolve(now);
    const done = () => resolve(spanishVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

export const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];
