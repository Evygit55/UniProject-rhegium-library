# Rhegium library

Applicazione web didattica per pubblicare e cercare biblioteche private, condividere copertine, trovare libri per area geografica, simulare richieste di prestito e consultare statistiche.

## Stack

- React + Vite
- Supabase Auth, PostgreSQL, Storage e Row Level Security
- PostGIS per la ricerca geografica
- Leaflet + OpenStreetMap per la mappa
- Recharts per i grafici
- GitHub per il repository e Cloudflare Pages per la pubblicazione gratuita del front-end

## Avvio rapido

Requisiti: Node.js 20 o superiore e npm.

```bash
npm install
cp .env.example .env.local
```

Compila `.env.local` con URL e chiave anonima del progetto Supabase:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Poi avvia:

```bash
npm run dev
```

Per una prova solo grafica, lascia le variabili non configurate: la home mostra dati dimostrativi, ma registrazione e salvataggio richiedono Supabase.

## Configurazione database

1. Crea un progetto Supabase.
2. In Database > Extensions abilita `postgis` nello schema `extensions`.
3. Apri SQL Editor ed esegui `supabase/schema.sql`.
4. In Authentication abilita la registrazione email/password.
5. In Storage verifica che esista il bucket pubblico `covers` (lo schema SQL lo crea e imposta le policy).
6. Registra un utente. Per generare dati di prova crea un utente dedicato, copia il suo UUID, sostituiscilo in `supabase/seed_demo.sql` ed esegui lo script.
7. Per abilitare la dashboard amministrativa modifica l'email in `supabase/promote_admin.sql` ed esegui lo script dal SQL Editor.

## Build

```bash
npm run build
npm run preview
```

## Note di sicurezza

- Nel browser si usa esclusivamente la chiave pubblicabile/anonima Supabase. 
- L'accesso alle tabelle è regolato da Row Level Security.
- Il profilo è leggibile direttamente soltanto dal proprietario; la ricerca restituisce il nome visualizzato e, soltanto con consenso, città e coordinate approssimate.
- Le coordinate precise non vengono mostrate pubblicamente.
- Le richieste di prestito sono simulazioni: non esiste un processo logistico o di pagamento.
- Per un servizio reale occorrono revisione di sicurezza, informativa privacy, termini d'uso, moderazione, backup e gestione delle segnalazioni.

## Struttura

```text
src/
  components/   componenti condivisi, autenticazione, mappa e schede
  pages/        catalogo, dettaglio, profilo, richieste, statistiche, admin
  lib/          client Supabase, dati demo, upload e miniature
supabase/
  schema.sql
  seed_demo.sql
  promote_admin.sql
```

Configurazione build Cloudflare Pages: `npm run build`, directory di output `dist`.
