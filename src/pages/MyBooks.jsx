import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/AuthProvider';

const labels = { published: 'Pubblicato', unavailable: 'Non disponibile', draft: 'Bozza' };

export default function MyBooks() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  async function load() {
    const { data, error: loadError } = await supabase.from('books').select('id,title,author,publication_year,status,thumbnail_url,created_at').eq('owner_id', user.id).order('created_at', { ascending: false });
    if (loadError) setError(loadError.message); else setBooks(data || []);
  }
  useEffect(() => { load(); }, []);
  async function changeStatus(id, status) {
    setBusyId(id); setError('');
    const { error: updateError } = await supabase.from('books').update({ status }).eq('id', id);
    if (updateError) setError(updateError.message); else await load();
    setBusyId('');
  }
  return <section className="content-section page-section narrow-section">
    <span className="eyebrow">LA TUA RACCOLTA</span><h1>I miei libri</h1><p className="muted">Gestisci la disponibilità dei volumi che hai pubblicato.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="my-books-list">{books.map((book) => <article className="my-book-row" key={book.id}>
      {book.thumbnail_url ? <img src={book.thumbnail_url} alt={`Copertina di ${book.title}`} /> : <div className="my-book-placeholder"><BookOpen size={20} /></div>}
      <div className="my-book-info"><h3>{book.title}</h3><p>{book.author}{book.publication_year ? ` · ${book.publication_year}` : ''}</p><small>{labels[book.status] || book.status}</small></div>
      <div className="my-book-actions"><Link className="icon-link" to={`/libro/${book.id}`} aria-label={`Apri ${book.title}`}><ExternalLink size={17} /></Link><select aria-label={`Disponibilità di ${book.title}`} value={book.status} disabled={busyId === book.id} onChange={(e) => changeStatus(book.id, e.target.value)}><option value="published">Pubblicato</option><option value="unavailable">Non disponibile</option></select></div>
    </article>)}</div>
    {books.length === 0 && !error && <div className="empty-state"><BookOpen size={28} /><h3>Il tuo scaffale è vuoto</h3><p>Pubblica il primo libro e condividilo con la comunità.</p><Link className="button primary" to="/aggiungi">Pubblica un libro</Link></div>}
  </section>;
}
