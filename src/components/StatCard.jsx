export default function StatCard({ icon: Icon, label, value, note }) {
  return <article className="stat-card"><div className="stat-icon"><Icon size={19} /></div><div><span className="stat-label">{label}</span><strong>{value ?? '—'}</strong>{note && <small>{note}</small>}</div></article>;
}
