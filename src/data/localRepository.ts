import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { UserDataRepository } from './repository';
import type {
  Book, BookProgress, ChatMessage, DayActivity, Highlight, Settings, UsageRecord,
} from '../types';
import { DEFAULT_SETTINGS } from './defaults';

interface LeadPathDB extends DBSchema {
  kv: { key: string; value: unknown };
  progress: { key: string; value: BookProgress };
  activity: { key: string; value: DayActivity };
  favorites: { key: string; value: { bookId: string; at: number } };
  highlights: { key: string; value: Highlight };
  userBooks: { key: string; value: Book };
  chats: { key: string; value: { bookId: string; messages: ChatMessage[] } };
  usage: { key: string; value: UsageRecord; indexes: { byMonth: string } };
}

const STORES = ['kv', 'progress', 'activity', 'favorites', 'highlights', 'userBooks', 'chats', 'usage'] as const;

export class LocalRepository implements UserDataRepository {
  private dbp: Promise<IDBPDatabase<LeadPathDB>>;

  constructor() {
    this.dbp = openDB<LeadPathDB>('leadpath', 1, {
      upgrade(db) {
        db.createObjectStore('kv');
        db.createObjectStore('progress', { keyPath: 'bookId' });
        db.createObjectStore('activity', { keyPath: 'date' });
        db.createObjectStore('favorites', { keyPath: 'bookId' });
        db.createObjectStore('highlights', { keyPath: 'id' });
        db.createObjectStore('userBooks', { keyPath: 'id' });
        db.createObjectStore('chats', { keyPath: 'bookId' });
        const usage = db.createObjectStore('usage', { keyPath: 'id' });
        usage.createIndex('byMonth', 'month');
      },
    });
  }

  async getSettings(): Promise<Settings> {
    const s = (await (await this.dbp).get('kv', 'settings')) as Partial<Settings> | undefined;
    return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
  }
  async saveSettings(s: Settings) { await (await this.dbp).put('kv', s, 'settings'); }

  async getProgress(id: string) { return (await this.dbp).get('progress', id); }
  async listProgress() { return (await this.dbp).getAll('progress'); }
  async saveProgress(p: BookProgress) { await (await this.dbp).put('progress', p); }

  async getActivity(date: string) { return (await this.dbp).get('activity', date); }
  async listActivity() { return (await this.dbp).getAll('activity'); }
  async saveActivity(a: DayActivity) { await (await this.dbp).put('activity', a); }

  async listFavorites() {
    const all = await (await this.dbp).getAll('favorites');
    return all.sort((a, b) => b.at - a.at).map((f) => f.bookId);
  }
  async setFavorite(bookId: string, fav: boolean) {
    const db = await this.dbp;
    if (fav) await db.put('favorites', { bookId, at: Date.now() });
    else await db.delete('favorites', bookId);
  }

  async listHighlights() {
    return (await (await this.dbp).getAll('highlights')).sort((a, b) => b.createdAt - a.createdAt);
  }
  async addHighlight(h: Highlight) { await (await this.dbp).put('highlights', h); }
  async deleteHighlight(id: string) { await (await this.dbp).delete('highlights', id); }

  async listUserBooks() { return (await this.dbp).getAll('userBooks'); }
  async saveUserBook(b: Book) { await (await this.dbp).put('userBooks', b); }
  async deleteUserBook(id: string) { await (await this.dbp).delete('userBooks', id); }

  async getChat(bookId: string) { return (await (await this.dbp).get('chats', bookId))?.messages ?? []; }
  async saveChat(bookId: string, messages: ChatMessage[]) { await (await this.dbp).put('chats', { bookId, messages }); }

  async addUsage(u: UsageRecord) { await (await this.dbp).put('usage', u); }
  async listUsage(month: string) { return (await this.dbp).getAllFromIndex('usage', 'byMonth', month); }

  async exportAll() {
    const db = await this.dbp;
    const out: Record<string, unknown> = { app: 'leadpath', version: 1, exportedAt: new Date().toISOString() };
    for (const s of STORES) {
      out[s] = s === 'kv' ? { settings: await db.get('kv', 'settings') } : await db.getAll(s);
    }
    return out;
  }

  async importAll(data: Record<string, unknown>) {
    if (data.app !== 'leadpath') throw new Error('El archivo no es una copia de LeadPath.');
    const db = await this.dbp;
    for (const s of STORES) {
      const tx = db.transaction(s, 'readwrite');
      await tx.store.clear();
      if (s === 'kv') {
        const settings = (data.kv as { settings?: unknown } | undefined)?.settings;
        if (settings) await tx.store.put(settings, 'settings');
      } else {
        for (const row of (data[s] as unknown[]) ?? []) await (tx.store as any).put(row);
      }
      await tx.done;
    }
  }
}
