import type { Book } from '../types';

/**
 * Divide cada página del lector en bloques y frases.
 * Las frases numeradas permiten que el audio resalte exactamente lo que lee
 * (y además evitan el corte de Chrome en Android con textos largos).
 */
export type BlockType = 'title' | 'p' | 'defenseTitle' | 'defense' | 'quoteTitle' | 'quote' | 'applyTitle' | 'apply';
export interface Sentence { i: number; text: string }
export interface Block { type: BlockType; sentences: Sentence[] }

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?…:;»”"])\s+(?=[A-ZÁÉÍÓÚÑ¿¡“«"0-9(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function buildPage(book: Book, page: number): Block[] {
  let i = 0;
  const blk = (type: BlockType, text: string): Block => ({
    type,
    sentences: (type === 'title' || type.endsWith('Title') ? [text] : splitSentences(text)).map((t) => ({ i: i++, text: t })),
  });
  const out: Block[] = [];
  if (page < book.ideas.length) {
    const idea = book.ideas[page];
    out.push(blk('title', idea.title));
    for (const para of idea.text.split(/\n\s*\n/)) out.push(blk('p', para));
    if (idea.defense) {
      out.push(blk('defenseTitle', 'Cómo detectarlo y defenderte'));
      for (const para of idea.defense.split(/\n\s*\n/)) out.push(blk('defense', para));
    }
  } else {
    out.push(blk('quoteTitle', 'Frase para recordar'));
    out.push(blk('quote', book.quote));
    out.push(blk('applyTitle', 'Cómo aplicarlo'));
    for (const step of book.apply) out.push(blk('apply', step));
  }
  return out;
}

export const flatSentences = (blocks: Block[]) => blocks.flatMap((b) => b.sentences);
