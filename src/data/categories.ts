import type { CategoryId } from '../types';

export const CATEGORIES: { id: CategoryId; name: string; emoji: string; color: string }[] = [
  { id: 'liderazgo', name: 'Liderazgo', emoji: '🧭', color: 'bg-teal-600' },
  { id: 'productividad', name: 'Productividad', emoji: '⏱️', color: 'bg-sky-600' },
  { id: 'comunicacion', name: 'Comunicación y oratoria', emoji: '🎤', color: 'bg-violet-600' },
  { id: 'persuasion', name: 'Persuasión y psicología', emoji: '🧠', color: 'bg-rose-600' },
  { id: 'finanzas', name: 'Finanzas personales', emoji: '💰', color: 'bg-amber-600' },
  { id: 'habitos', name: 'Hábitos', emoji: '🔁', color: 'bg-emerald-600' },
  { id: 'seguridad', name: 'Seguridad y prevención de riesgos', emoji: '🛡️', color: 'bg-slate-600' },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
