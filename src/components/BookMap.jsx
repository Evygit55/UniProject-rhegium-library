import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

const bookIcon = L.divIcon({ className: 'book-map-marker', html: '<span></span>', iconSize: [20, 20], iconAnchor: [10, 10] });

export default function BookMap({ books = [] }) {
  const mapped = books.filter((book) => Number.isFinite(Number(book.approx_latitude)) && Number.isFinite(Number(book.approx_longitude)));
  const center = mapped.length ? [Number(mapped[0].approx_latitude), Number(mapped[0].approx_longitude)] : [41.9, 12.5];
  return (
    <div className="map-frame">
      <MapContainer center={center} zoom={mapped.length ? 9 : 5} scrollWheelZoom className="leaflet-map">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {mapped.map((book) => (
          <Marker key={book.book_id || book.id} position={[Number(book.approx_latitude), Number(book.approx_longitude)]} icon={bookIcon}>
            <Popup><strong>{book.title}</strong><br />{book.city || 'Località'}<br /><Link to={`/libro/${book.book_id || book.id}`}>Dettagli libro</Link></Popup>
          </Marker>
        ))}
      </MapContainer>
      {mapped.length === 0 && <div className="map-empty-note">Nessuna posizione condivisa. Puoi comunque esplorare i libri nell’elenco.</div>}
    </div>
  );
}
