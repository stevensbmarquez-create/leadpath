import { repo } from '../data';
import { addDays, dayKey } from './dates';
import type { DayActivity } from '../types';

/** Marca una idea como leída hoy y en el progreso del libro. */
export async function markIdeaRead(bookId: string, index: number) {
  const today = dayKey();
  const act = (await repo.getActivity(today)) ?? { date: today, ideas: [] };
  const key = `${bookId}:${index}`;
  if (!act.ideas.includes(key)) {
    act.ideas.push(key);
    await repo.saveActivity(act);
  }
  const p = (await repo.getProgress(bookId)) ?? { bookId, lastIdea: 0, readIdeas: [], updatedAt: 0 };
  if (!p.readIdeas.includes(index)) p.readIdeas.push(index);
  p.updatedAt = Date.now();
  await repo.saveProgress(p);
}

export interface HabitStats {
  todayCount: number;
  goal: number;
  streak: number;
  bestStreak: number;
  history: DayActivity[]; // más reciente primero
}

/**
 * Racha = días seguidos en que se cumplió la meta.
 * Si hoy todavía no se cumple, la racha cuenta hasta ayer (no se pierde aún).
 */
export async function habitStats(goal: number): Promise<HabitStats> {
  const list = await repo.listActivity();
  const map = new Map(list.map((a) => [a.date, a.ideas.length]));
  const today = dayKey();
  const met = (k: string) => (map.get(k) ?? 0) >= goal;

  let streak = 0;
  let cursor = met(today) ? today : addDays(today, -1);
  while (met(cursor)) { streak++; cursor = addDays(cursor, -1); }

  let best = 0, run = 0, prev = '';
  for (const k of [...map.keys()].sort()) {
    if (!met(k)) { run = 0; prev = k; continue; }
    run = prev && addDays(prev, 1) === k && run > 0 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return {
    todayCount: map.get(today) ?? 0,
    goal,
    streak,
    bestStreak: Math.max(best, streak),
    history: list.sort((a, b) => b.date.localeCompare(a.date)),
  };
}
