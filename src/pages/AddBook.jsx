import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, UploadCloud } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { categories as demoCategories } from '../lib/demoData';
import { uploadBookImages } from '../lib/images';
import { useAuth } from '../components/AuthProvider';

export default function AddBook() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState(demoCategories);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [form, setForm] = useState({ title: '', author: '', year: '', category_id: '', description: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (supabase) supabase.from('categories').select('id,name').order('name').then(({ data }) => data && setCategories(data)); }, []);
  useEffect(() => { if (!file) { setPreview(''); return; } const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);

  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (!supabase) throw new Error('Supabase non è configurato.');
      const id = crypto.randomUUID();
      const { error: insertError } = await supabase.from('books').insert({
        id, owner_id: user.id, title: form.title.trim(), author: form.author.trim(),
        publication_year: form.year ? Number(form.year) : null, category_id: form.category_id || null,
        description: form.description.trim(), status: 'published',
      });
      if (insertError) throw insertError;
      if (file) {
        const images = await uploadBookImages(supabase, user.id, id, file);
        const { error: imageError } = await supabase.from('books').update({ cover_url: images.coverUrl, thumbnail_url: images.thumbUrl }).eq('id', id);
        if (imageError) throw imageError;
      }
      navigate(`/libro/${id}`);
    } catch (e) { setError(e.message || 'Impossibile pubblicare il libro.'); }
    finally { setBusy(false); }
  }

  return <section className="content-section page-section narrow-section">
    <span className="eyebrow">AGGIUNGI AL CATALOGO</span><h1>Condividi un libro</h1><p className="muted">Racconta alla comunità cosa custodisci sul tuo scaffale.</p>
    <form className="editor-form" onSubmit={submit}>
      <div className="form-two-col"><label>Titolo<input name="title" value={form.title} onChange={update} required maxLength={180} /></label><label>Autore<input name="author" value={form.author} onChange={update} required maxLength={140} /></label></div>
      <div className="form-two-col"><label>Anno di pubblicazione<input type="number" name="year" value={form.year} onChange={update} min="0" max={new Date().getFullYear() + 1} /></label><label>Categoria<select name="category_id" value={form.category_id} onChange={update}><option value="">Seleziona una categoria</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
      <label>Descrizione<textarea name="description" value={form.description} onChange={update} rows="4" maxLength={1500} placeholder="Condizioni del volume, edizione, disponibilità…" /></label>
      <div className="upload-area"><div className="upload-heading"><ImagePlus size={20} /><div><strong>Copertina del libro</strong><small>JPG, PNG o WebP · massimo 8 MB</small></div></div><label className="upload-control"><UploadCloud size={18} /> Scegli immagine<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>{preview && <img className="upload-preview" src={preview} alt="Anteprima della copertina selezionata" />}<small>La piattaforma crea automaticamente una copertina ottimizzata e una miniatura.</small></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="button secondary" onClick={() => navigate(-1)}>Annulla</button><button type="submit" className="button primary" disabled={busy}>{busy ? 'Pubblicazione…' : 'Pubblica libro'}</button></div>
    </form>
  </section>;
}
