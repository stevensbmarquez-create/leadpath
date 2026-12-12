import type { Settings } from '../types';

export const DEFAULT_PROFILE =
  'Soy supervisor de seguridad de un centro comercial en Ecuador y tengo a cargo unos 30 agentes. ' +
  'También estudio Seguridad y Prevención de Riesgos Laborales. Prefiero ejemplos prácticos, ' +
  'aplicables a turnos, rondas, atención de incidentes, trato con clientes y manejo de equipo.';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  fontSize: 18,
  voiceURI: null,
  rate: 1,
  keepScreenOn: true,
  dailyGoal: 3,
  profile: DEFAULT_PROFILE,
  accessCode: '',
  chatModel: 'claude-haiku-5-5',
  summaryModel: 'claude-sonnet-5-5',
  monthlyCapUsd: 5,
};
