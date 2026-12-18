import { MapPin, ArrowUpRight, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const id = book.book_id || book.id;
  return (
    <article className="book-card">
      <Link to={`/libro/${id}`} className="cover-wrap" aria-label={`Apri ${book.title}`}>
        {book.thumbnail_url || book.cover_url ? <img src={book.thumbnail_url || book.cover_url} alt={`Copertina di ${book.title}`} loading="lazy" /> : <div className="cover-placeholder"><span>SV</span><BookFallback title={book.title} /></div>}
        <span className="cover-arrow"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="book-card-body">
        <span className="category-tag">{book.category || 'Senza categoria'}</span>
        <h3><Link to={`/libro/${id}`}>{book.title}</Link></h3>
        <p className="book-author">{book.author}{book.year ? ` · ${book.year}` : ''}</p>
        <div className="book-meta">
          <span><MapPin size={14} /> {book.city || 'Località non indicata'}</span>
          {book.distance_km != null && <span>{Number(book.distance_km).toLocaleString('it-IT')} km</span>}
        </div>
      </div>
    </article>
  );
}

function BookFallback({ title }) {
  return <span className="fallback-title">{title}</span>;
}
