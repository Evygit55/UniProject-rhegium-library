import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AuthPanel() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', display_name: '', city: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError(''); setMessage(''); setBusy(true);
    try {
      if (!supabase) throw new Error('Configura prima le variabili Supabase nel file .env.local.');
      if (mode === 'register') {
        const { data, error: authError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: { data: { display_name: form.display_name, city: form.city } },
        });
        if (authError) throw authError;
        if (data.session) navigate('/profilo');
        else setMessage('Registrazione completata. Controlla la casella email per confermare l’account.');
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
        if (authError) throw authError;
        navigate('/');
      }
    } catch (e) {
      setError(e.message || 'Operazione non riuscita.');
    } finally { setBusy(false); }
  }

  return (
    <section className="auth-card">
      <span className="eyebrow">LA TUA COMUNITÀ DI LETTURA</span>
      <h1>{mode === 'login' ? 'Bentornato' : 'Crea il tuo profilo'}</h1>
      <p className="muted">Condividi i libri che ami e scopri le biblioteche vicino a te.</p>
      <div className="auth-switch">
        <button className={mode === 'login' ? 'selected' : ''} onClick={() => setMode('login')}>Accedi</button>
        <button className={mode === 'register' ? 'selected' : ''} onClick={() => setMode('register')}>Registrati</button>
      </div>
      <form onSubmit={submit} className="form-stack">
        {mode === 'register' && <>
          <label>Nome visualizzato<input name="display_name" value={form.display_name} onChange={update} required maxLength={60} /></label>
          <label>Città<input name="city" value={form.city} onChange={update} required maxLength={100} /></label>
        </>}
        <label>Email<input type="email" name="email" autoComplete="email" value={form.email} onChange={update} required /></label>
        <label>Password<input type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={update} minLength={8} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="button primary full" type="submit" disabled={busy}>{busy ? 'Attendi…' : mode === 'login' ? 'Accedi' : 'Crea account'}</button>
      </form>
      <p className="small muted">Continuando accetti di usare la piattaforma nel rispetto della privacy degli altri lettori.</p>
      <Link to="/" className="back-link">Torna alla pagina iniziale</Link>
    </section>
  );
}
