import { Link } from 'react-router-dom';
import type { Book } from '../types';
import { categoryById } from '../data/categories';
import { AiBadge } from './AiBadge';

export function BookCover({ book, className = 'w-16 h-24' }: { book: Book; className?: string }) {
  const cat = categoryById(book.category);
  return (
    <div className={`${className} ${cat?.color ?? 'bg-slate-600'} flex shrink-0 flex-col justify-between rounded-lg p-1.5 text-white shadow`}>
      <span className="text-lg leading-none">{cat?.emoji}</span>
      <span className="line-clamp-3 text-[9px] font-semibold leading-tight">{book.title}</span>
    </div>
  );
}

export function BookCard({ book, progress }: { book: Book; progress?: number }) {
  return (
    <Link to={`/libro/${book.id}`} className="card flex gap-3 p-3 active:scale-[.99]">
      <BookCover book={book} />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold leading-snug">{book.title}</h3>
        <p className="text-sm text-slate-500">{book.author}</p>
        <p className="mt-1 text-xs text-slate-500">{book.minutes} min · {book.ideas.length} ideas</p>
        {book.source === 'ai' && <AiBadge className="mt-1" />}
        {progress !== undefined && progress > 0 && (
          <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700">
            <div className="h-full rounded-full bg-teal-600" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        )}
      </div>
    </Link>
  );
}
