import { LocalRepository } from './localRepository';
import type { UserDataRepository } from './repository';

/**
 * Punto único donde se elige la implementación.
 * Fase 2: `export const repo: UserDataRepository = new SupabaseRepository(...)`.
 */
export const repo: UserDataRepository = new LocalRepository();
