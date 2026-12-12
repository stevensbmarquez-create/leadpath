/**
 * Contrato de la capa de datos del usuario.
 *
 * Hoy lo implementa LocalRepository (IndexedDB en el teléfono).
 * En la Fase 2 basta con crear, por ejemplo, SupabaseRepository que cumpla
 * esta misma interfaz y cambiar una línea en src/data/index.ts.
 * El resto de la app no sabe dónde se guardan los datos.
 */
import type {
  Book, BookProgress, ChatMessage, DayActivity, Highlight, Settings, UsageRecord,
} from '../types';

export interface UserDataRepository {
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;

  getProgress(bookId: string): Promise<BookProgress | undefined>;
  listProgress(): Promise<BookProgress[]>;
  saveProgress(p: BookProgress): Promise<void>;

  getActivity(date: string): Promise<DayActivity | undefined>;
  listActivity(): Promise<DayActivity[]>;
  saveActivity(a: DayActivity): Promise<void>;

  listFavorites(): Promise<string[]>;
  setFavorite(bookId: string, fav: boolean): Promise<void>;

  listHighlights(): Promise<Highlight[]>;
  addHighlight(h: Highlight): Promise<void>;
  deleteHighlight(id: string): Promise<void>;

  listUserBooks(): Promise<Book[]>;
  saveUserBook(b: Book): Promise<void>;
  deleteUserBook(id: string): Promise<void>;

  getChat(bookId: string): Promise<ChatMessage[]>;
  saveChat(bookId: string, msgs: ChatMessage[]): Promise<void>;

  addUsage(u: UsageRecord): Promise<void>;
  listUsage(month: string): Promise<UsageRecord[]>;

  exportAll(): Promise<Record<string, unknown>>;
  importAll(data: Record<string, unknown>): Promise<void>;
}
