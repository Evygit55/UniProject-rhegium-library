import { useEffect, useState } from 'react';
import { BookOpen, Eye, Handshake, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';
import { supabase } from '../lib/supabase';

export default function Statistics() {
  const [summary, setSummary] = useState(null); const [books, setBooks] = useState([]); const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([supabase.rpc('my_stats'), supabase.rpc('my_book_stats')]).then(([a, b]) => {
      if (a.error) setError(a.error.message); else setSummary(a.data?.[0] || {});
      if (b.error) setError(b.error.message); else setBooks(b.data || []);
    });
  }, []);
  return <section className="content-section page-section"><span className="eyebrow">IL TUO IMPATTO NELLA COMUNITÀ</span><h1>Le tue statistiche</h1><p className="muted">Un riepilogo delle letture condivise e delle richieste ricevute.</p>
    {error && <p className="form-error">{error}</p>}
    <div className="stats-grid"><StatCard icon={BookOpen} label="Libri pubblicati" value={summary?.book_count ?? '—'} /><StatCard icon={Eye} label="Visualizzazioni" value={summary?.total_views ?? '—'} /><StatCard icon={Handshake} label="Richieste in attesa" value={summary?.pending_requests ?? '—'} /><StatCard icon={CheckCircle2} label="Richieste accettate" value={summary?.approved_requests ?? '—'} /></div>
    <div className="chart-panel"><div className="chart-heading"><div><h2>Interesse per i tuoi libri</h2><p className="muted">Visualizzazioni e richieste ricevute, per volume.</p></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={books} margin={{ top: 10, right: 12, left: -18, bottom: 30 }}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="title" interval={0} angle={-15} textAnchor="end" height={55} tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="views" name="Visualizzazioni" fill="#3a7568" radius={[5, 5, 0, 0]} /><Bar dataKey="requests" name="Richieste" fill="#d68b55" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>{books.length === 0 && <p className="muted">Pubblica un libro per iniziare a raccogliere statistiche.</p>}</div>
  </section>;
}
