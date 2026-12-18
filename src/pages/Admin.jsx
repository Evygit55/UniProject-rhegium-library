import { useEffect, useState } from 'react';
import { Users, BookOpen, Handshake, ShieldAlert } from 'lucide-react';
import StatCard from '../components/StatCard';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/AuthProvider';

export default function Admin() {
  const { profile } = useAuth(); const [data, setData] = useState(null); const [error, setError] = useState('');
  useEffect(() => { if (!profile?.is_admin) return; supabase.rpc('admin_summary').then(({ data: result, error: queryError }) => { if (queryError) setError(queryError.message); else setData(result?.[0] || null); }); }, [profile]);
  if (!profile?.is_admin) return <section className="content-section page-section"><div className="empty-state"><ShieldAlert size={28} /><h2>Accesso riservato</h2><p>Questa sezione è disponibile soltanto agli amministratori.</p></div></section>;
  return <section className="content-section page-section"><span className="eyebrow">GESTIONE DEL SERVIZIO</span><h1>Dashboard amministrativa</h1><p className="muted">Indicatori aggregati della piattaforma. Non vengono mostrate coordinate o dati di contatto personali.</p>{error && <p className="form-error">{error}</p>}<div className="stats-grid"><StatCard icon={Users} label="Utenti registrati" value={data?.users_count ?? '—'} /><StatCard icon={BookOpen} label="Libri pubblicati" value={data?.books_count ?? '—'} /><StatCard icon={Handshake} label="Richieste totali" value={data?.requests_count ?? '—'} /></div></section>;
}
