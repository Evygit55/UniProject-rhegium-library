import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import { useAuth } from './components/AuthProvider';
import { isSupabaseConfigured } from './lib/supabase';
import Discover from './pages/Discover';
import MapPage from './pages/MapPage';
import BookDetail from './pages/BookDetail';
import AddBook from './pages/AddBook';
import MyBooks from './pages/MyBooks';
import Profile from './pages/Profile';
import Requests from './pages/Requests';
import Statistics from './pages/Statistics';
import Admin from './pages/Admin';
import AuthPanel from './components/AuthPanel';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-center">Caricamento…</div>;
  return user ? children : <Navigate to="/accesso" replace />;
}

export default function App() {
  const { loading } = useAuth();
  return (
    <>
      <Header />
      {!isSupabaseConfigured && <div className="demo-banner">Modalità demo: esplorazione attiva. Configura Supabase per registrare utenti e salvare contenuti.</div>}
      <main className="app-main">
        {loading ? <div className="page-center">Caricamento…</div> : (
          <Routes>
            <Route path="/" element={<Discover />} />
            <Route path="/mappa" element={<MapPage />} />
            <Route path="/libro/:id" element={<BookDetail />} />
            <Route path="/accesso" element={<AuthPanel />} />
            <Route path="/aggiungi" element={<RequireAuth><AddBook /></RequireAuth>} />
            <Route path="/i-miei-libri" element={<RequireAuth><MyBooks /></RequireAuth>} />
            <Route path="/profilo" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="/richieste" element={<RequireAuth><Requests /></RequireAuth>} />
            <Route path="/statistiche" element={<RequireAuth><Statistics /></RequireAuth>} />
            <Route path="/amministrazione" element={<RequireAuth><Admin /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
      <footer className="site-footer"><span>Rhegium library</span><span>Un piccolo spazio per far circolare le storie.</span><span>Prototipo didattico · Privacy prima di tutto</span></footer>
    </>
  );
}
