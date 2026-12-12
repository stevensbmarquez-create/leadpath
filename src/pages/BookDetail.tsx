import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useAsync } from '../hooks/useAsync';
import { getBook } from '../data/catalog';
import { repo } from '../data';
import { categoryById } from '../data/categories';
import { BookCover } from '../components/BookCard';
import { AiBadge } from '../components/AiBadge';
import { Icon } from '../components/Icon';

export default function BookDetail() {
  const { id = '' } = useParams();
  const { tick, bump } = useApp();
  const nav = useNavigate();
  const data = useAsync(async () => ({
    book: await getBook(id),
    progress: await repo.getProgress(id),
    fav: (await repo.listFavorites()).includes(id),
  }), [id, tick]);

  if (!data) return null;
  const { book, progress, fav } = data;
  if (!book) return <p className="py-10 text-center">No encontramos este resumen. <Link className="text-teal-700 underline" to="/biblioteca">Ir a la biblioteca</Link></p>;
  const read = new Set(progress?.readIdeas ?? []);
  const start = progress && progress.lastIdea < book.ideas.length + 1 ? progress.lastIdea : 0;

  const toggleFav = async () => { await repo.setFavorite(book.id, !fav); bump(); };
  const remove = async () => {
    if (!confirm('¿Eliminar este resumen generado por IA?')) return;
    await repo.deleteUserBook(book.id);
    bump();
    nav('/biblioteca');
  };

  return (
    <div className="space-y-5">
      <button onClick={() => nav(-1)} className="-ml-2 flex items-center text-sm text-slate-500"><Icon name="back" className="size-5" />Volver</button>
      <div className="flex gap-4">
        <BookCover book={book} className="w-24 h-36" />
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-teal-700 dark:text-teal-400">{categoryById(book.category)?.name}</p>
          <h1 className="text-2xl font-bold leading-tight">{book.title}</h1>
          <p className="text-slate-500">{book.author}</p>
          <p className="mt-1 text-sm text-slate-500">{book.minutes} min · {book.ideas.length} ideas clave</p>
          {book.source === 'ai' && <AiBadge className="mt-2" />}
        </div>
      </div>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">{book.description}</p>

      <div className="grid grid-cols-2 gap-2">
        <Link to={`/libro/${book.id}/leer?p=${start}`} className="btn-primary"><Icon name="book" className="size-5" />{start > 0 ? 'Continuar' : 'Leer'}</Link>
        <Link to={`/libro/${book.id}/leer?p=${start}&audio=1`} className="btn-ghost"><Icon name="headphones" className="size-5" />Escuchar</Link>
        <button onClick={toggleFav} className="btn-ghost">
          <Icon name="heart" className={`size-5 ${fav ? 'text-rose-600' : ''}`} filled={fav} />{fav ? 'En favoritos' : 'Favorito'}
        </button>
        <Link to={`/libro/${book.id}/chat`} className="btn-ghost"><Icon name="chat" className="size-5" />Preguntar</Link>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-bold">Ideas clave</h2>
        <ol className="space-y-2">
          {book.ideas.map((idea, i) => (
            <li key={i}>
              <Link to={`/libro/${book.id}/leer?p=${i}`} className="card flex items-center gap-3 p-3">
                <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${read.has(i) ? 'bg-teal-600 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>
                  {read.has(i) ? '✓' : i + 1}
                </span>
                <span className="text-sm font-medium">{idea.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      {book.source === 'ai' && (
        <button onClick={remove} className="btn-ghost w-full text-rose-600"><Icon name="trash" className="size-5" />Eliminar resumen</button>
      )}
    </div>
  );
}
