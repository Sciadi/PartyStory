# 🎮 PartyStory - Web App Multiplayer Realtime

PartyStory è una web app multiplayer pensata per essere utilizzata sia da desktop che da mobile. La piattaforma permette di giocare a giochi di creatività e party games in tempo reale.

## ✨ Caratteristiche

- 🎭 **Modalità "Storia Assurda"**: Crea storie divertenti e imprevedibili con gli amici
- 👥 **Multiplayer**: Da 2 a 8 giocatori
- 🔊 **Sintesi Vocale**: Le storie vengono lette ad alta voce
- 📱 **Mobile-First**: Design responsive per tutti i dispositivi
- ⚡ **Realtime**: Comunicazione istantanea con Socket.io
- 🎨 **UI Colorata**: Interfaccia divertente con animazioni fluide
- 🔄 **Replay Istantaneo**: Gioca più partite senza ricreare la stanza
- 💾 **Auto-Save**: Recupera la sessione dopo reload della pagina
- 👑 **Controllo Host**: Rimuovi giocatori indesiderati
- ⏱️ **Grace Period**: 30 secondi per riconnettersi dopo disconnessione

## 🚀 Deploy

Vedi [DEPLOY.md](./DEPLOY.md) per le istruzioni complete su come deployare gratuitamente su Vercel + Render

## 🏗️ Architettura

### Backend

- **Node.js** + **Express**
- **Socket.io** per comunicazione realtime
- Gestione stanze e logica di gioco

### Frontend

- **React** + **Vite**
- **TailwindCSS** per lo styling
- **Framer Motion** per animazioni
- **Web Speech API** per sintesi vocale

## 📦 Installazione e Avvio

### Opzione 1: 🐳 Docker (Consigliato)

La soluzione più semplice e veloce per avviare il progetto.

#### Prerequisiti

- Docker
- Docker Compose

#### Sviluppo con Docker

\`\`\`bash

# Clona il repository

git clone <repository-url>
cd PartyStory

# Avvia il progetto in modalità development

docker-compose -f docker-compose.dev.yml up --build
\`\`\`

L'applicazione sarà disponibile su:

- **Frontend**: `http://localhost:5173`
- **Backend**: `http://localhost:3000`

Per fermare i container:
\`\`\`bash
docker-compose -f docker-compose.dev.yml down
\`\`\`

#### Produzione con Docker

\`\`\`bash

# Build e avvio in modalità produzione

docker-compose up --build -d
\`\`\`

L'applicazione sarà disponibile su:

- **Frontend**: `http://localhost` (porta 80)
- **Backend**: `http://localhost:3000`

Per fermare i container:
\`\`\`bash
docker-compose down
\`\`\`

### Opzione 2: 💻 Installazione Locale

#### Prerequisiti

- Node.js (v18 o superiore)
- npm o yarn

#### 1. Clona il repository

\`\`\`bash
git clone <repository-url>
cd PartyStory
\`\`\`

#### 2. Installa le dipendenze del Backend

\`\`\`bash
cd backend
npm install
\`\`\`

#### 3. Installa le dipendenze del Frontend

\`\`\`bash
cd ../frontend
npm install
\`\`\`

#### 4. Avvio del Progetto

**Backend (Porta 3000)**

\`\`\`bash
cd backend
npm run dev
\`\`\`

Il server sarà disponibile su `http://localhost:3000`

**Frontend (Porta 5173)**

Apri un nuovo terminale:

\`\`\`bash
cd frontend
npm run dev
\`\`\`

L'applicazione sarà disponibile su `http://localhost:5173`

## 🎮 Come Giocare

1. **Crea una stanza**: Il primo giocatore crea una stanza e riceve un codice
2. **Invita gli amici**: Condividi il codice con 3-7 amici
3. **Configura la partita**: L'host può personalizzare numero di turni e domande
4. **Inizia a giocare**: Ogni giocatore risponde alle domande turno dopo turno
5. **Leggi le storie**: Alla fine, le risposte vengono mescolate creando storie assurde!

## 📁 Struttura del Progetto

\`\`\`
PartyStory/
├── backend/
│ ├── server.js # Server Express + Socket.io
│ ├── socket-handlers.js # Gestione eventi Socket.io
│ ├── Dockerfile # Docker per produzione
│ ├── Dockerfile.dev # Docker per sviluppo
│ └── package.json
│
├── frontend/
│ ├── src/
│ │ ├── components/ # Componenti riutilizzabili
│ │ ├── pages/ # Pagine principali
│ │ │ ├── Home.jsx # Schermata iniziale
│ │ │ ├── Lobby.jsx # Sala d'attesa
│ │ │ ├── Game.jsx # Schermata di gioco
│ │ │ └── Results.jsx # Risultati finali
│ │ ├── hooks/ # Custom hooks
│ │ │ ├── useSocket.js # Hook per Socket.io
│ │ │ └── useSpeech.js # Hook per sintesi vocale
│ │ ├── styles/ # Stili CSS
│ │ ├── App.jsx # Componente principale
│ │ └── main.jsx # Entry point
│ ├── nginx.conf # Configurazione Nginx
│ ├── Dockerfile # Docker per produzione
│ ├── Dockerfile.dev # Docker per sviluppo
│ ├── index.html
│ └── package.json
│
├── docs/
│ └── partystory-specs.md # Specifiche tecniche
│
├── docker-compose.yml # Docker Compose per produzione
├── docker-compose.dev.yml # Docker Compose per sviluppo
├── .dockerignore # File da ignorare in Docker
└── README.md
\`\`\`

## 🔌 Eventi Socket.io

### Client → Server

- `create_room` - Crea una nuova stanza
- `join_room` - Unisciti a una stanza esistente
- `configure_game` - Configura i parametri di gioco (solo host)
- `start_game` - Avvia la partita (solo host)
- `send_answer` - Invia la risposta del turno corrente

### Server → Client

- `room_created` - Stanza creata con successo
- `room_joined` - Unito alla stanza
- `player_joined` - Nuovo giocatore entrato
- `player_left` - Giocatore uscito
- `game_configured` - Configurazione aggiornata
- `game_started` - Partita iniziata
- `next_turn` - Nuovo turno iniziato
- `answer_received` - Risposta ricevuta (progresso)
- `turn_completed` - Turno completato
- `game_finished` - Partita terminata con storie
- `new_host` - Nuovo host assegnato
- `error` - Errore generico

## 📱 Responsività Mobile

**PartyStory è progettato con approccio Mobile-First**, garantendo un'esperienza ottimale su tutti i dispositivi.

### Requisiti di Design

- ✅ **Layout Responsive**: Si adatta automaticamente a smartphone, tablet e desktop
- ✅ **Touch-Friendly**: Pulsanti e aree interattive con dimensioni adeguate per il tocco
- ✅ **Orientamento Verticale**: Design ottimizzato per l'uso in verticale su mobile
- ✅ **Performance**: Animazioni ottimizzate per dispositivi con risorse limitate
- ✅ **Viewport Adaptive**: Utilizza TailwindCSS responsive utilities (sm:, md:, lg:)

### Breakpoint TailwindCSS

- **Mobile**: < 640px (default)
- **Tablet**: ≥ 640px (sm:)
- **Desktop**: ≥ 768px (md:), ≥ 1024px (lg:)

### Test Responsività

Per testare su dispositivi mobili:

1. Apri DevTools (F12)
2. Attiva Device Toolbar (Ctrl+Shift+M / Cmd+Shift+M)
3. Seleziona un dispositivo mobile dalla lista

Oppure accedi direttamente da smartphone/tablet all'URL del server.

## 🎨 Personalizzazione

### Colori (TailwindCSS)

I colori principali sono definiti in `frontend/tailwind.config.js`:

\`\`\`javascript
colors: {
primary: '#FF6B6B',
secondary: '#4ECDC4',
accent: '#FFE66D',
dark: '#2C3E50',
light: '#F7F7F7'
}
\`\`\`

### Configurazione Server

Per modificare la porta del backend, edita `backend/server.js`:

\`\`\`javascript
const PORT = process.env.PORT || 3000;
\`\`\`

Per modificare l'URL del server nel frontend, edita `frontend/src/hooks/useSocket.js`:

\`\`\`javascript
const SOCKET_URL = 'http://localhost:3000'
\`\`\`

## 🔧 Sviluppo

### Hot Reload

Entrambi i server supportano l'hot reload:

- **Backend**: Usa `nodemon` per riavviare automaticamente
- **Frontend**: Vite gestisce l'HMR (Hot Module Replacement)

### Build per Produzione

Frontend:
\`\`\`bash
cd frontend
npm run build
\`\`\`

Il build sarà disponibile in `frontend/dist/`

## 🚀 Deploy

### 🐳 Docker (Consigliato)

Il modo più semplice per deployare il progetto è utilizzare Docker:

\`\`\`bash

# Su qualsiasi server con Docker installato

git clone <repository-url>
cd PartyStory
docker-compose up -d
\`\`\`

### Cloud Platforms

#### Backend

Puoi deployare il backend su:

- **Railway** / **Render**: Supportano Docker nativamente
  \`\`\`bash

  # Usa il Dockerfile in backend/ per il deployment

  \`\`\`

- **Heroku** / **DigitalOcean**: Compatibili con Node.js
- **AWS ECS** / **Google Cloud Run**: Per deployment containerizzato

Ricorda di configurare le variabili d'ambiente per CORS e Socket.io.

#### Frontend

Puoi deployare il frontend su:

- **Vercel** / **Netlify**: Build automatico con Vite
- **Nginx** / **Apache**: Usa i file in `frontend/dist/` dopo `npm run build`

- **AWS S3 + CloudFront** / **Google Cloud Storage**: Per hosting statico

Assicurati di aggiornare `SOCKET_URL` in `frontend/src/hooks/useSocket.js` con l'URL del tuo backend in produzione.

### Variabili d'Ambiente

Crea file `.env` per configurazioni personalizzate:

**Backend (.env)**
\`\`\`env
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://tuodominio.com
\`\`\`

**Frontend (.env)**
\`\`\`env
VITE_BACKEND_URL=https://api.tuodominio.com
\`\`\`

## 📝 Funzionalità Future

- 🎨 Nuove modalità di gioco (Disegno & Indovina, Quiz, ecc.)
- 🏆 Sistema di punteggi e classifiche
- 🎭 Avatar personalizzabili
- 💾 Salvataggio storie preferite
- 🌍 Supporto multilingua
- 🎵 Effetti sonori e musica di sottofondo

## 🐛 Bug e Suggerimenti

Se trovi bug o hai suggerimenti, apri una issue su GitHub!

## 📄 Licenza

MIT License - Sentiti libero di usare questo progetto per scopi personali o commerciali.

## 👥 Contributi

I contributi sono benvenuti! Per contribuire:

1. Fai un fork del progetto
2. Crea un branch per la tua feature (`git checkout -b feature/AmazingFeature`)
3. Committa le modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Pusha il branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

## 🎉 Divertiti!

PartyStory è fatto per divertirsi con gli amici. Buon gioco! 🎮✨
