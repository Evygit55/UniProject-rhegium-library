import { useEffect, useState } from 'react';
import { Check, Clock3, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/AuthProvider';

const statusLabels = { pending: 'In attesa', approved: 'Accettata', declined: 'Rifiutata', cancelled: 'Annullata' };

export default function Requests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]); const [error, setError] = useState('');
  async function load() {
    const { data, error: loadError } = await supabase.from('loan_requests').select('*').order('created_at', { ascending: false });
    if (loadError) setError(loadError.message); else setRequests(data || []);
  }
  useEffect(() => { load(); }, []);
  async function updateStatus(id, status) {
    const { error: updateError } = await supabase.from('loan_requests').update({ status }).eq('id', id);
    if (updateError) setError(updateError.message); else load();
  }
  return <section className="content-section page-section narrow-section"><span className="eyebrow">PRESTITI E CONSULTAZIONI</span><h1>Le tue richieste</h1><p className="muted">Qui trovi le richieste che hai inviato e quelle ricevute per i tuoi libri.</p>
    {error && <p className="form-error">{error}</p>}
    <div className="request-list">{requests.map((item) => {
      const incoming = item.owner_id === user.id;
      return <article className="request-card" key={item.id}><div className="request-card-main"><span className={`status-pill status-${item.status}`}><Clock3 size={13} /> {statusLabels[item.status] || item.status}</span><h3>{item.book_title}</h3><p>{incoming ? `Richiesta da ${item.requester_name || 'un lettore'}` : `Inviata a ${item.owner_name || 'un lettore'}`}</p><p className="request-message">{item.message || 'Nessun messaggio.'}</p><small>{new Date(item.created_at).toLocaleString('it-IT')}</small></div>
        {incoming && item.status === 'pending' && <div className="request-actions"><button className="button small primary" onClick={() => updateStatus(item.id, 'approved')}><Check size={15} /> Accetta</button><button className="button small secondary" onClick={() => updateStatus(item.id, 'declined')}><XCircle size={15} /> Rifiuta</button></div>}
      </article>;
    })}</div>
    {requests.length === 0 && !error && <div className="empty-state"><Clock3 size={26} /><h3>Nessuna richiesta per ora</h3><p>Quando chiederai o riceverai un prestito, lo troverai qui.</p></div>}
  </section>;
}
