export const categories = [
  { id: 'romanzi', name: 'Romanzi' },
  { id: 'saggistica', name: 'Saggistica' },
  { id: 'storia', name: 'Storia' },
  { id: 'arte', name: 'Arte e fotografia' },
  { id: 'scienza', name: 'Scienza' },
  { id: 'bambini', name: 'Bambini e ragazzi' },
];

export const demoBooks = [
  {
    book_id: 'demo-1', title: 'Il nome della rosa', author: 'Umberto Eco', year: 1980,
    description: 'Un giallo storico ambientato in un monastero medievale. Copia in buone condizioni.',
    category: 'Romanzi', owner_name: 'Giulia', city: 'Rossano', approx_latitude: 39.58,
    approx_longitude: 16.63, distance_km: null, thumbnail_url: 'https://covers.openlibrary.org/b/isbn/9788845292613-M.jpg',
  },
  {
    book_id: 'demo-2', title: 'Breve storia del tempo', author: 'Stephen Hawking', year: 1988,
    description: 'Una introduzione divulgativa ai grandi temi della cosmologia moderna.',
    category: 'Scienza', owner_name: 'Marco', city: 'Corigliano-Rossano', approx_latitude: 39.66,
    approx_longitude: 16.52, distance_km: null, thumbnail_url: 'https://covers.openlibrary.org/b/isbn/9780553380163-M.jpg',
  },
  {
    book_id: 'demo-3', title: 'La storia', author: 'Elsa Morante', year: 1974,
    description: 'Romanzo del Novecento italiano. Disponibile per consultazione e prestito.',
    category: 'Storia', owner_name: 'Elena', city: 'Cosenza', approx_latitude: 39.30,
    approx_longitude: 16.25, distance_km: null, thumbnail_url: 'https://covers.openlibrary.org/b/isbn/9788807880676-M.jpg',
  },
  {
    book_id: 'demo-4', title: 'Il piccolo principe', author: 'Antoine de Saint-Exupéry', year: 1943,
    description: 'Edizione illustrata, adatta anche a lettori giovani.',
    category: 'Bambini e ragazzi', owner_name: 'Paolo', city: 'Sibari', approx_latitude: 39.75,
    approx_longitude: 16.45, distance_km: null, thumbnail_url: 'https://covers.openlibrary.org/b/isbn/9780156012195-M.jpg',
  },
];
