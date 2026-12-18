import { BookOpen, Compass, MapPinned, Plus, BarChart3, UserRound, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from './AuthProvider';

const links = [
  { to: '/', label: 'Esplora', icon: Compass },
  { to: '/mappa', label: 'Mappa', icon: MapPinned },
  { to: '/aggiungi', label: 'Pubblica libro', icon: Plus },
  { to: '/statistiche', label: 'Statistiche', icon: BarChart3 },
];

export default function Header() {
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand-mark"><img src="/favicon.webp.png" alt="Rhegium Library" /></span>
          <span>Rhegium <em>Library</em></span>
        </Link>
        <button className="mobile-menu" aria-label={open ? 'Chiudi menu' : 'Apri menu'} onClick={() => setOpen(!open)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Navigazione principale">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <Icon size={17} /> {label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to="/i-miei-libri" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>I miei libri</NavLink>
              <NavLink to="/richieste" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Richieste</NavLink>
              {profile?.is_admin && <NavLink to="/amministrazione" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Admin</NavLink>}
              <NavLink to="/profilo" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}><UserRound size={17} /> Profilo</NavLink>
              <button className="nav-link nav-button" onClick={() => { signOut(); setOpen(false); }}><LogOut size={17} /> Esci</button>
            </>
          ) : (
            <NavLink to="/accesso" className="nav-link login-link" onClick={() => setOpen(false)}><LogIn size={17} /> Accedi</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
