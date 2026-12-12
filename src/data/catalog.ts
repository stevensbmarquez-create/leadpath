import type { Book } from '../types';
import { repo } from '.';

// Todos los JSON de /content se incluyen en la app al compilar.
const files = import.meta.glob('/content/*.json', { eager: true, import: 'default' }) as Record<string, Book>;

export const CURATED: Book[] = Object.values(files)
  .map((b) => ({ ...b, source: 'curated' as const }))
  .sort((a, b) => a.title.localeCompare(b.title, 'es'));

export async function allBooks(): Promise<Book[]> {
  const mine = await repo.listUserBooks();
  return [...mine.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)), ...CURATED];
}

export async function getBook(id: string): Promise<Book | undefined> {
  return CURATED.find((b) => b.id === id) ?? (await repo.listUserBooks()).find((b) => b.id === id);
}

/** Páginas del lector: una por idea + una final (frase + cómo aplicarlo). */
export const pageCount = (b: Book) => b.ideas.length + 1;
