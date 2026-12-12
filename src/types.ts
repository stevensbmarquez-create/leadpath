// Tipos compartidos de LeadPath.

export type CategoryId =
  | 'liderazgo'
  | 'productividad'
  | 'comunicacion'
  | 'persuasion'
  | 'finanzas'
  | 'habitos'
  | 'seguridad';

export interface Idea {
  title: string;
  text: string;
  /** Solo en libros de poder / psicología oscura: cómo detectarlo y defenderte. */
  defense?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: CategoryId;
  minutes: number;
  /** Una o dos frases que describen el libro. */
  description: string;
  ideas: Idea[];
  /** Frase para recordar. */
  quote: string;
  /** Pasos de "cómo aplicarlo". */
  apply: string[];
  /** curated = escrito por el equipo; ai = generado a pedido. */
  source: 'curated' | 'ai';
  /** Plan mínimo para leerlo (Fase 2). Hoy todo es accesible. */
  tier?: 'free' | 'premium';
  createdAt?: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Settings {
  theme: ThemeMode;
  fontSize: number; // px
  voiceURI: string | null;
  rate: number; // 0.75 – 2
  keepScreenOn: boolean;
  dailyGoal: number; // ideas por día
  profile: string;
  accessCode: string;
  chatModel: string;
  summaryModel: string;
  monthlyCapUsd: number;
}

export interface BookProgress {
  bookId: string;
  lastIdea: number;
  readIdeas: number[];
  updatedAt: number;
}

/** Actividad de un día: claves "bookId:indice" de las ideas leídas. */
export interface DayActivity {
  date: string; // YYYY-MM-DD (hora local)
  ideas: string[];
}

export interface Highlight {
  id: string;
  bookId: string;
  bookTitle: string;
  text: string;
  createdAt: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  at: number;
}

export interface UsageRecord {
  id: string;
  month: string; // YYYY-MM
  at: number;
  kind: 'chat' | 'summary';
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}
