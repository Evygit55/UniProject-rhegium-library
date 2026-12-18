import { useEffect, useState } from 'react';
import { MapPin, Info } from 'lucide-react';
import BookMap from '../components/BookMap';
import BookCard from '../components/BookCard';
import { demoBooks } from '../lib/demoData';
import { supabase } from '../lib/supabase';

export default function MapPage() {
  const [books, setBooks] = useState(demoBooks);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) return;
    supabase.rpc('search_books', { p_query: null, p_category_id: null, p_lat: null, p_lon: null, p_radius_km: null })
      .then(({ data, error: queryError }) => { if (queryError) setError(queryError.message); else setBooks(data || []); });
  }, []);
  return <section className="content-section page-section">
    <div className="section-heading"><div><span className="eyebrow">DOVE SI INCONTRANO LE STORIE</span><h1>La mappa dei libri</h1><p className="muted">Ogni punto rappresenta una raccolta che ha scelto di condividere la propria zona.</p></div><span className="result-count"><MapPin size={15} /> {books.filter((b) => b.approx_latitude != null).length} posizioni</span></div>
    <div className="privacy-note"><Info size={18} /><p>Per proteggere chi partecipa, le coordinate visualizzate sono arrotondate. L’indirizzo esatto non viene mai mostrato pubblicamente.</p></div>
    {error && <p className="form-error">{error}</p>}
    <BookMap books={books} />
    <h2 className="subsection-title">Libri presenti nel catalogo</h2>
    <div className="book-grid">{books.slice(0, 8).map((book) => <BookCard key={book.book_id || book.id} book={book} />)}</div>
  </section>;
}
