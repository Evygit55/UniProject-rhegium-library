import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CalendarDays, UserRound, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { demoBooks } from '../lib/demoData';
import { useAuth } from '../components/AuthProvider';

export default function BookDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [book, setBook] = useState(demoBooks.find((item) => item.book_id === id) || null);
  const [message, setMessage] = useState('Ciao! Vorrei sapere se il libro è disponibile per un prestito o una consultazione.');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    (async () => {
      const { data } = await supabase.rpc('search_books', { p_query: null, p_category_id: null, p_lat: null, p_lon: null, p_radius_km: null });
      let found = (data || []).find((item) => item.book_id === id) || null;
      if (!found && user) {
        const { data: ownBook } = await supabase.from('books').select('*, category:categories(name)').eq('id', id).eq('owner_id', user.id).maybeSingle();
        if (ownBook) {
          const { data: ownProfile } = await supabase.from('profiles').select('display_name,city').eq('id', user.id).maybeSingle();
          found = { ...ownBook, book_id: ownBook.id, year: ownBook.publication_year, category: ownBook.category?.name, owner_name: ownProfile?.display_name, city: ownProfile?.city };
        }
      }
      if (active) setBook(found);
    })();
    if (user && !id.startsWith('demo-')) supabase.rpc('record_book_view', { p_book_id: id });
    return () => { active = false; };
  }, [id, user]);

  async function requestLoan(event) {
    event.preventDefault(); setError(''); setNotice('');
    if (!user) { navigate('/accesso'); return; }
    if (!book || id.startsWith('demo-')) { setError('Le richieste sono disponibili per i libri pubblicati su Supabase.'); return; }
    setSending(true);
    const { error: requestError } = await supabase.from('loan_requests').insert({
      book_id: id, book_title: book.title, owner_id: book.owner_id, message: message.trim(),
    });
    setSending(false);
    if (requestError) setError(requestError.message);
    else setNotice('Richiesta inviata. La trovi nella sezione Richieste del tuo profilo.');
  }

  if (!book) return <section className="content-section page-section"><div className="empty-state"><h2>Libro non trovato</h2><Link to="/">Torna al catalogo</Link></div></section>;
  return <section className="content-section page-section">
    <Link to="/" className="back-link"><ArrowLeft size={16} /> Torna al catalogo</Link>
    <div className="detail-layout">
      <div className="detail-cover">{book.cover_url || book.thumbnail_url ? <img src={book.cover_url || book.thumbnail_url} alt={`Copertina di ${book.title}`} /> : <div className="cover-placeholder large"><span>SV</span><strong>{book.title}</strong></div>}</div>
      <div className="detail-copy">
        <span className="category-tag">{book.category || 'Senza categoria'}</span>
        <h1>{book.title}</h1><p className="detail-author">{book.author}</p>
        <div className="detail-meta"><span><CalendarDays size={16} /> {book.year || 'Anno non indicato'}</span><span><UserRound size={16} /> {book.owner_name || 'Lettore della comunità'}</span><span><MapPin size={16} /> {book.city || 'Zona non indicata'}</span></div>
        <p className="detail-description">{book.description || 'Nessuna descrizione inserita.'}</p>
        <div className="privacy-note compact"><MapPin size={17} /><p>La zona è indicativa. L’indirizzo e i recapiti vengono condivisi solo se il proprietario decide di farlo.</p></div>
        {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-success" role="status">{notice}</p>}
        <form className="request-form" onSubmit={requestLoan}><label>Invia una richiesta al proprietario<textarea value={message} onChange={(e) => setMessage(e.target.value)} rows="3" maxLength={500} required /></label><button className="button primary" disabled={sending}><Send size={16} /> {sending ? 'Invio…' : 'Richiedi prestito / consultazione'}</button></form>
      </div>
    </div>
  </section>;
}
