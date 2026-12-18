import { useEffect, useState } from 'react';
import { LocateFixed, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/AuthProvider';

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({ display_name: '', city: '', bio: '', latitude: '', longitude: '', share_location: false });
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!profile) return;
    setForm({ display_name: profile.display_name || '', city: profile.city || '', bio: profile.bio || '', latitude: profile.latitude ?? '', longitude: profile.longitude ?? '', share_location: Boolean(profile.share_location) });
  }, [profile]);
  function update(event) { const { name, value, type, checked } = event.target; setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value })); }
  function locate() {
    setError('');
    navigator.geolocation?.getCurrentPosition(({ coords }) => setForm((current) => ({ ...current, latitude: coords.latitude.toFixed(5), longitude: coords.longitude.toFixed(5) })), () => setError('Posizione non disponibile. Inserisci le coordinate manualmente.'), { enableHighAccuracy: false });
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    const latitude = form.latitude === '' ? null : Number(form.latitude); const longitude = form.longitude === '' ? null : Number(form.longitude);
    if ((latitude === null) !== (longitude === null) || (latitude !== null && (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180))) { setError('Inserisci entrambe le coordinate con valori validi.'); setBusy(false); return; }
    const { error: saveError } = await supabase.from('profiles').update({ display_name: form.display_name.trim(), city: form.city.trim(), bio: form.bio.trim(), latitude, longitude, share_location: form.share_location }).eq('id', user.id);
    setBusy(false);
    if (saveError) setError(saveError.message); else { await refreshProfile(); setMessage('Profilo aggiornato.'); }
  }
  return <section className="content-section page-section narrow-section">
    <span className="eyebrow">IL TUO SPAZIO PERSONALE</span><h1>Il mio profilo</h1><p className="muted">Gestisci le informazioni visibili alla comunità e le preferenze di posizione.</p>
    <form className="editor-form" onSubmit={save}>
      <label>Email<input value={user.email || ''} disabled /></label>
      <div className="form-two-col"><label>Nome visualizzato<input name="display_name" value={form.display_name} onChange={update} required maxLength={60} /></label><label>Città<input name="city" value={form.city} onChange={update} maxLength={100} /></label></div>
      <label>Presentazione<textarea name="bio" rows="3" maxLength={500} value={form.bio} onChange={update} placeholder="Quali generi ami leggere?" /></label>
      <div className="privacy-panel"><div className="privacy-panel-title"><ShieldCheck size={19} /><strong>Controllo della posizione</strong></div><p>Le coordinate precise sono private. Se attivi la condivisione, la mappa mostra soltanto una posizione approssimata (coordinate arrotondate).</p><div className="form-two-col"><label>Latitudine<input type="number" step="any" name="latitude" value={form.latitude} onChange={update} placeholder="es. 39.58" /></label><label>Longitudine<input type="number" step="any" name="longitude" value={form.longitude} onChange={update} placeholder="es. 16.63" /></label></div><button type="button" className="text-button" onClick={locate}><LocateFixed size={16} /> Usa la mia posizione (con consenso)</button><label className="checkbox-row"><input type="checkbox" name="share_location" checked={form.share_location} onChange={update} /> Condividi la mia zona approssimativa sulla mappa</label></div>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}
      <button className="button primary" type="submit" disabled={busy}>{busy ? 'Salvataggio…' : 'Salva profilo'}</button>
    </form>
  </section>;
}
