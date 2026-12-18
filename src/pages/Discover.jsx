import { useEffect, useMemo, useState } from 'react';
import { Search, MapPin, ArrowRight, BookOpen, Navigation, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import { demoBooks, categories } from '../lib/demoData';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/AuthProvider';

export default function Discover() {
  const { profile } = useAuth();
  const [books, setBooks] = useState(demoBooks);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [radius, setRadius] = useState('25');
  const [coords, setCoords] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile?.latitude && profile?.longitude) setCoords({ lat: profile.latitude, lon: profile.longitude });
  }, [profile]);

  async function search(event) {
    event?.preventDefault();
    if (!supabase) {
      const filtered = demoBooks.filter((book) => `${book.title} ${book.author} ${book.city}`.toLowerCase().includes(query.toLowerCase()) && (!category || book.category === categories.find((item) => item.id === category)?.name));
      setBooks(filtered);
      return;
    }
    setBusy(true); setError('');
    try {
      const args = {
        p_query: query || null,
        p_category_id: category || null,
        p_lat: coords?.lat ?? null,
        p_lon: coords?.lon ?? null,
        p_radius_km: coords ? Number(radius) : null,
      };
      const { data, error: searchError } = await supabase.rpc('search_books', args);
      if (searchError) throw searchError;
      setBooks(data || []);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  function locate() {
    setError('');
    if (!navigator.geolocation) { setError('La geolocalizzazione non è supportata da questo browser.'); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords: point }) => { setCoords({ lat: point.latitude, lon: point.longitude }); },
      () => setError('Posizione non disponibile. Puoi inserirla nel profilo.'),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  useEffect(() => { search(); }, []);

  const totalLabel = useMemo(() => `${books.length} ${books.length === 1 ? 'libro trovato' : 'libri trovati'}`, [books.length]);

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">BIBLIOTECHE PRIVATE · COMUNITÀ LOCALI</span>
          <h1>Le storie più belle<br /><em>non restano sugli scaffali.</em></h1>
          <p>Scopri i libri condivisi dalle persone vicino a te. Cerca, conosci nuovi lettori e fai circolare le tue storie.</p>
          <div className="hero-actions"><Link className="button primary" to="/aggiungi">Condividi un libro <ArrowRight size={17} /></Link><Link className="text-link" to="/mappa">Esplora la mappa <MapPin size={16} /></Link></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="hero-sun" /><div className="hero-book book-one" /><div className="hero-book book-two" /><div className="hero-book book-three" /><div className="hero-note"><BookOpen size={17} /><span>Una biblioteca<br />di vicinato</span></div></div>
      </section>

      <section className="content-section discover-section">
        <div className="section-heading"><div><span className="eyebrow">ESPLORA IL CATALOGO</span><h2>Un libro può avvicinare</h2><p className="muted">Cerca tra i volumi messi a disposizione dalla comunità.</p></div><span className="result-count">{totalLabel}</span></div>
        <form className="search-panel" onSubmit={search}>
          <label className="search-field"><Search size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Titolo, autore o città…" aria-label="Cerca titolo, autore o città" /></label>
          <label className="filter-field"><SlidersHorizontal size={17} /><select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtra per categoria"><option value="">Tutte le categorie</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <div className="distance-filter"><button type="button" className={`location-button ${coords ? 'is-set' : ''}`} onClick={locate}><Navigation size={16} /> {coords ? 'Posizione attiva' : 'Vicino a me'}</button><select value={radius} onChange={(e) => setRadius(e.target.value)} aria-label="Raggio di ricerca"><option value="5">5 km</option><option value="10">10 km</option><option value="25">25 km</option><option value="50">50 km</option><option value="100">100 km</option></select></div>
          <button type="submit" className="button primary search-submit" disabled={busy}>{busy ? 'Cerco…' : 'Cerca'}</button>
        </form>
        {error && <p className="form-error inline-error" role="alert">{error}</p>}
        <div className="book-grid">{books.map((book) => <BookCard key={book.book_id || book.id} book={book} />)}</div>
        {books.length === 0 && <div className="empty-state"><BookOpen size={28} /><h3>Nessun libro trovato</h3><p>Prova a modificare i termini di ricerca o la categoria.</p></div>}
        <div className="catalog-bottom"><span>La posizione mostrata sulla mappa è approssimata per proteggere la privacy.</span><Link className="text-link" to="/mappa">Vedi tutti i punti sulla mappa <ArrowRight size={16} /></Link></div>
      </section>

      <section className="community-strip"><div><span className="eyebrow">PICCOLE BIBLIOTECHE, GRANDI STORIE</span><h2>Il tuo scaffale può diventare<br /><em>il prossimo incontro.</em></h2></div><Link to="/accesso" className="button light">Entra nella comunità <ArrowRight size={17} /></Link></section>
    </>
  );
}
