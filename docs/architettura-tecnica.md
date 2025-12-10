# 🏗️ Architettura Tecnica di PartyStory

## 📋 Indice

1. [Panoramica Generale](#panoramica-generale)
2. [Stack Tecnologico](#stack-tecnologico)
3. [Architettura Client-Server](#architettura-client-server)
4. [WebSocket e Socket.io](#websocket-e-socketio)
5. [Flusso dei Dati](#flusso-dei-dati)
6. [Docker e Containerizzazione](#docker-e-containerizzazione)
7. [Gestione dello Stato](#gestione-dello-stato)

---

## 🎯 Panoramica Generale

PartyStory è una **web application multiplayer in tempo reale** che permette a più utenti di giocare insieme creando storie collaborative. L'architettura è progettata per garantire:

- **Comunicazione bidirezionale in tempo reale** tra client e server
- **Sincronizzazione dello stato** tra tutti i giocatori
- **Scalabilità** per gestire multiple stanze di gioco simultanee
- **Isolamento** tramite containerizzazione Docker

### Perché questa architettura?

✅ **Realtime**: I giochi multiplayer necessitano di aggiornamenti istantanei  
✅ **Stateless Backend**: Non richiede database per funzionare (stanze in memoria)  
✅ **Modularità**: Facile aggiungere nuove modalità di gioco  
✅ **Semplicità**: Stack tecnologico minimal ma potente

---

## 🛠️ Stack Tecnologico

### Frontend

```
React 18.2.0          → Libreria UI component-based
Vite 5.0.8            → Build tool velocissimo (HMR)
TailwindCSS 3.4.0     → Utility-first CSS framework
Framer Motion 11.0.0  → Animazioni fluide e dichiarative
Socket.io-client 4.6.1 → Client WebSocket per comunicazione realtime
```

**Perché React?**

- Component-based: ogni pagina/elemento è riutilizzabile
- Virtual DOM: rendering efficiente
- Hooks: gestione stato semplificata
- Ecosistema maturo

**Perché Vite?**

- HMR (Hot Module Replacement) istantaneo
- Build ottimizzato con Rollup
- Supporto nativo ESM
- Dev server velocissimo

### Backend

```
Node.js 18+           → Runtime JavaScript server-side
Express 4.18.2        → Web framework minimale
Socket.io 4.6.1       → Libreria WebSocket con fallback
CORS 2.8.5            → Gestione Cross-Origin requests
```

**Perché Node.js?**

- JavaScript full-stack (stesso linguaggio client/server)
- Event-driven: perfetto per I/O real-time
- Non-blocking: gestisce molte connessioni simultanee
- NPM ecosystem ricchissimo

**Perché Express?**

- Minimal e flessibile
- Middleware-based
- Routing semplice
- Industria standard

### Containerizzazione

```
Docker                → Containerizzazione applicazione
Docker Compose        → Orchestrazione multi-container
```

---

## 🔄 Architettura Client-Server

```
┌─────────────────────────────────────────────────────────────┐
│                         BROWSER                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              React Application (Port 5174)             │ │
│  │                                                        │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │ │
│  │  │  Home    │  │  Lobby   │  │   Game   │           │ │
│  │  │  Page    │  │  Page    │  │   Page   │           │ │
│  │  └──────────┘  └──────────┘  └──────────┘           │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────────────────┐     │ │
│  │  │         useSocket Hook                      │     │ │
│  │  │  - Gestisce connessione Socket.io           │     │ │
│  │  │  - Emette eventi al server                  │     │ │
│  │  │  - Ascolta eventi dal server                │     │ │
│  │  └─────────────────────────────────────────────┘     │ │
│  │                       │                               │ │
│  └───────────────────────┼───────────────────────────────┘ │
│                          │                                  │
└──────────────────────────┼──────────────────────────────────┘
                           │
                           │ WebSocket / HTTP Polling
                           │ (Bidirezionale)
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    DOCKER CONTAINER                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Node.js Server (Port 3001 → 3000)             │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────────────────┐     │ │
│  │  │         Express HTTP Server                 │     │ │
│  │  │  - Health check endpoint                    │     │ │
│  │  │  - CORS configuration                       │     │ │
│  │  └─────────────────────────────────────────────┘     │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────────────────┐     │ │
│  │  │         Socket.io Server                    │     │ │
│  │  │  - Gestisce connessioni WebSocket           │     │ │
│  │  │  - Broadcast messaggi a tutti i client      │     │ │
│  │  │  - Gestisce rooms (stanze di gioco)         │     │ │
│  │  └─────────────────────────────────────────────┘     │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────────────────┐     │ │
│  │  │         Socket Handlers                     │     │ │
│  │  │  - create_room, join_room                   │     │ │
│  │  │  - start_game, send_answer                  │     │ │
│  │  │  - Logica di gioco                          │     │ │
│  │  └─────────────────────────────────────────────┘     │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────────────────┐     │ │
│  │  │         In-Memory Storage                   │     │ │
│  │  │  Map<roomCode, RoomData>                    │     │ │
│  │  │  - Stanze attive                            │     │ │
│  │  │  - Giocatori                                │     │ │
│  │  │  - Stato partite                            │     │ │
│  │  └─────────────────────────────────────────────┘     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Separazione delle Responsabilità

**Frontend (React):**

- Gestisce UI/UX e interazioni utente
- Mantiene stato locale (pagina corrente, input utente)
- Invia comandi al backend via Socket.io
- Riceve aggiornamenti e li visualizza

**Backend (Node.js):**

- Gestisce logica di business (regole del gioco)
- Mantiene stato globale (stanze, giocatori)
- Coordina comunicazioni tra giocatori
- Valida azioni e previene cheating

---

## 🔌 WebSocket e Socket.io

### Cos'è WebSocket?

WebSocket è un **protocollo di comunicazione bidirezionale** su TCP che permette:

1. **Connessione persistente**: Una volta stabilita, rimane aperta
2. **Full-duplex**: Client e server possono inviare dati in qualsiasi momento
3. **Low latency**: Nessun overhead HTTP per ogni messaggio
4. **Efficienza**: Meno banda rispetto a HTTP polling

### Differenza con HTTP tradizionale

**HTTP (Request-Response):**

```
Client → Richiesta HTTP → Server
Client ← Risposta HTTP ← Server
[Connessione chiusa]

Per ricevere aggiornamenti: polling continuo (inefficiente)
```

**WebSocket (Bidirezionale):**

```
Client ↔ Connessione sempre aperta ↔ Server
Client → Messaggio → Server (in qualsiasi momento)
Client ← Messaggio ← Server (in qualsiasi momento)
```

### Perché Socket.io invece di WebSocket puro?

Socket.io è una **libreria che astrae WebSocket** aggiungendo funzionalità:

✅ **Fallback automatico**: Se WebSocket fallisce, usa HTTP long-polling  
✅ **Riconnessione automatica**: Gestisce disconnessioni di rete  
✅ **Rooms**: Raggruppamento logico di connessioni  
✅ **Broadcasting**: Invia messaggi a gruppi specifici  
✅ **Eventi custom**: Più leggibile di messaggi raw

### Come funziona Socket.io in PartyStory

#### 1. Connessione Iniziale (Handshake)

```javascript
// Frontend (useSocket.js)
const socket = io("http://localhost:3001", {
  transports: ["websocket", "polling"], // Prova WebSocket, fallback polling
  autoConnect: true, // Connetti automaticamente
  reconnection: true, // Riconnetti se cade
});
```

**Processo:**

1. Client tenta connessione WebSocket a `ws://localhost:3001`
2. Se fallisce, usa HTTP long-polling
3. Server accetta connessione e assegna un ID univoco
4. Client e server si scambiano configurazioni

#### 2. Emissione Eventi (Client → Server)

```javascript
// Frontend: Utente crea una stanza
socket.emit("create_room", {
  playerName: "Sciadi",
});
```

**Processo:**

1. Socket.io serializza l'oggetto in JSON
2. Invia tramite WebSocket (o polling) al server
3. Server riceve e triggera l'handler corrispondente

```javascript
// Backend (socket-handlers.js)
socket.on("create_room", ({ playerName }) => {
  const roomCode = generateRoomCode();
  const room = createRoom(roomCode, socket.id);
  // ... logica ...
  socket.emit("room_created", { roomCode, room });
});
```

#### 3. Broadcasting (Server → Tutti i Client)

```javascript
// Backend: Notifica tutti i giocatori nella stanza
io.to(roomCode).emit("player_joined", {
  player: newPlayer,
  room: getRoomInfo(room),
});
```

**Processo:**

1. Server identifica tutti i socket nella room `roomCode`
2. Invia il messaggio a ciascuno di essi
3. Ogni client riceve e aggiorna UI

#### 4. Rooms (Stanze)

Socket.io implementa il concetto di "rooms" per raggruppare connessioni:

```javascript
// Un socket entra in una room
socket.join("ROOM123");

// Invia messaggio a tutti in quella room
io.to("ROOM123").emit("game_started");

// Esce dalla room
socket.leave("ROOM123");
```

**Vantaggi:**

- Isolamento: messaggi solo ai giocatori della stessa partita
- Efficienza: non serve iterare tutti i socket connessi
- Automatico: Socket.io gestisce tutto internamente

---

## 📊 Flusso dei Dati - Esempio Completo

### Scenario: Utente crea una stanza

```
┌─────────┐                                           ┌─────────┐
│ Browser │                                           │ Server  │
└────┬────┘                                           └────┬────┘
     │                                                      │
     │ 1. Utente clicca "Crea Stanza"                     │
     │    nome = "Sciadi"                                  │
     │                                                      │
     │ 2. socket.emit('create_room', {playerName})         │
     ├────────────────────────────────────────────────────>│
     │                                                      │
     │                      3. Server riceve evento        │
     │                         - Genera roomCode (es.ABC123)
     │                         - Crea oggetto room in Map  │
     │                         - Aggiunge socket alla room │
     │                         - Salva player in room.players
     │                                                      │
     │ 4. socket.emit('room_created', {roomCode, room})    │
     │<────────────────────────────────────────────────────┤
     │                                                      │
     │ 5. Frontend riceve risposta                         │
     │    - Salva roomCode nello stato                     │
     │    - Cambia pagina → Lobby                          │
     │    - Mostra codice stanza all'utente                │
     │                                                      │
```

### Scenario: Secondo giocatore si unisce

```
┌──────────┐        ┌──────────┐                    ┌─────────┐
│Browser 1 │        │Browser 2 │                    │ Server  │
│ (Host)   │        │ (Guest)  │                    └────┬────┘
└────┬─────┘        └────┬─────┘                         │
     │                   │                                │
     │                   │ 1. emit('join_room',           │
     │                   │    {roomCode: 'ABC123',        │
     │                   │     playerName: 'Mario'})      │
     │                   ├───────────────────────────────>│
     │                   │                                │
     │                   │         2. Server valida       │
     │                   │            - Stanza esiste?    │
     │                   │            - < 8 giocatori?    │
     │                   │            - Stato = waiting?  │
     │                   │                                │
     │                   │         3. Se OK:              │
     │                   │            - Aggiunge player   │
     │                   │            - Socket join room  │
     │                   │                                │
     │                   │ 4. emit('room_joined', ...)    │
     │                   │<───────────────────────────────┤
     │                   │                                │
     │ 5. io.to('ABC123').emit('player_joined', ...)      │
     │<──────────────────┼────────────────────────────────┤
     │                   │<───────────────────────────────┤
     │                   │                                │
     │ 6. Entrambi vedono il nuovo giocatore              │
     │    nella lista                                     │
     │                   │                                │
```

### Scenario: Avvio partita e invio risposte

```
┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐      ┌─────────┐
│Player 1 │  │Player 2 │  │Player 3 │  │Player 4 │      │ Server  │
└────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘      └────┬────┘
     │            │            │            │                  │
     │ 1. emit('start_game')                │                  │
     ├─────────────────────────────────────────────────────────>│
     │            │            │            │                  │
     │            │            │            │  2. Valida:      │
     │            │            │            │     - È l'host?  │
     │            │            │            │     - >= 4 player?
     │            │            │            │                  │
     │            │            │            │  3. room.gameState = 'playing'
     │            │            │            │     room.currentTurn = 0
     │            │            │            │                  │
     │ 4. io.to(room).emit('game_started', {prompt: 'Chi'})    │
     │<─────────────────────────────────────────────────────────┤
     │            │<───────────────────────────────────────────┤
     │            │            │<──────────────────────────────┤
     │            │            │            │<─────────────────┤
     │            │            │            │                  │
     │ 5. Tutti vedono il prompt e input                       │
     │    "Chi"                │            │                  │
     │            │            │            │                  │
     │ 6. emit('send_answer', {answer: 'Superman'})            │
     ├─────────────────────────────────────────────────────────>│
     │            │            │            │                  │
     │            │ 7. emit('send_answer', {answer: 'Batman'}) │
     │            ├───────────────────────────────────────────>│
     │            │            │            │                  │
     │            │            │            │  8. Server salva:│
     │            │            │            │     room.answers[0] = [
     │            │            │            │       {player: P1, answer: 'Superman'},
     │            │            │            │       {player: P2, answer: 'Batman'},
     │            │            │            │       ...
     │            │            │            │     ]
     │            │            │            │                  │
     │ 9. io.to(room).emit('answer_received', {answered: 2, total: 4})
     │<─────────────────────────────────────────────────────────┤
     │            │<───────────────────────────────────────────┤
     │            │            │<──────────────────────────────┤
     │            │            │            │<─────────────────┤
     │            │            │            │                  │
     │ 10. Tutti vedono progresso: 2/4                         │
     │            │            │            │                  │
```

---

## 🐳 Docker e Containerizzazione

### Perché Docker?

**Problemi senza Docker:**

- "Funziona sulla mia macchina" 😅
- Dipendenze diverse tra sviluppatori
- Setup complicato per nuovi membri del team
- Ambiente dev ≠ produzione

**Vantaggi con Docker:**

- ✅ Ambiente identico per tutti
- ✅ Isolamento (non inquina il sistema host)
- ✅ Portabilità (funziona ovunque)
- ✅ Scalabilità (facile replicare)

### Architettura Docker di PartyStory

```
┌────────────────────────────────────────────────────────┐
│                    HOST MACHINE                        │
│                    (macOS / Linux / Windows)           │
│                                                        │
│  ┌──────────────────────────────────────────────────┐ │
│  │           Docker Desktop / Docker Engine         │ │
│  │                                                  │ │
│  │  ┌─────────────────────────────────────────┐   │ │
│  │  │  Bridge Network: partystory-network     │   │ │
│  │  │                                          │   │ │
│  │  │  ┌────────────────────────────────────┐ │   │ │
│  │  │  │  Container: backend                │ │   │ │
│  │  │  │  - Image: partystory-backend       │ │   │ │
│  │  │  │  - Port: 3001 → 3000               │ │   │ │
│  │  │  │  - Volume: ./backend → /app        │ │   │ │
│  │  │  │  - Command: npm run dev            │ │   │ │
│  │  │  └────────────────────────────────────┘ │   │ │
│  │  │               ↕                          │   │ │
│  │  │  ┌────────────────────────────────────┐ │   │ │
│  │  │  │  Container: frontend               │ │   │ │
│  │  │  │  - Image: partystory-frontend      │ │   │ │
│  │  │  │  - Port: 5174 → 5173               │ │   │ │
│  │  │  │  - Volume: ./frontend → /app       │ │   │ │
│  │  │  │  - Command: npm run dev            │ │   │ │
│  │  │  └────────────────────────────────────┘ │   │ │
│  │  └─────────────────────────────────────────┘   │ │
│  └──────────────────────────────────────────────────┘ │
│         ↑                                    ↑         │
│         │ Port 3001                 Port 5174│         │
│         │                                    │         │
└─────────┼────────────────────────────────────┼─────────┘
          │                                    │
          └──────────── Browser ───────────────┘
                   (localhost:5174)
```

### Come funziona Docker Compose

**docker-compose.dev.yml:**

```yaml
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    ports:
      - "3001:3000" # Host:Container
    volumes:
      - ./backend:/app # Hot reload
      - /app/node_modules # Preserve node_modules
    networks:
      - partystory-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports:
      - "5174:5173"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend # Avvia dopo backend
    networks:
      - partystory-network
```

**Cosa succede quando esegui `docker-compose up`:**

1. **Build delle immagini:**

   - Legge i Dockerfile
   - Installa dipendenze npm
   - Copia il codice

2. **Crea la network:**

   - Bridge network per comunicazione inter-container

3. **Avvia i container:**

   - Backend parte per primo
   - Frontend aspetta che backend sia ready

4. **Mount dei volumi:**

   - Sincronizza codice host ↔ container
   - Permette hot reload (modifichi il file → ricarica automaticamente)

5. **Port mapping:**
   - Espone le porte sull'host
   - `localhost:3001` → backend container:3000
   - `localhost:5174` → frontend container:5173

### Volumes e Hot Reload

**Problema:** Modifichi il codice e devi ribuilare l'immagine?  
**Soluzione:** Volumes!

```yaml
volumes:
  - ./backend:/app # Monta directory locale in /app del container
  - /app/node_modules # Ma non sovrascrivere node_modules
```

**Come funziona:**

1. Modifichi `backend/server.js` sulla tua macchina
2. Docker sincronizza il file nel container
3. Nodemon rileva il cambiamento
4. Riavvia automaticamente il server
5. Zero downtime, zero rebuild!

---

## 🧠 Gestione dello Stato

### Frontend State (React)

PartyStory usa **React Hooks** per gestire lo stato locale:

```javascript
// App.jsx - Stato globale dell'app
const [currentPage, setCurrentPage] = useState("home");
const [roomCode, setRoomCode] = useState("");
const [playerName, setPlayerName] = useState("");
const [isHost, setIsHost] = useState(false);
const [room, setRoom] = useState(null);
```

**Pattern:**

- Ogni pagina ha il suo stato locale
- L'App mantiene stato globale (pagina corrente, dati stanza)
- useSocket hook gestisce la connessione Socket.io

### Backend State (In-Memory Map)

```javascript
// socket-handlers.js
const rooms = new Map()

// Struttura di una room:
{
  code: 'ABC123',
  hostId: 'socket_id_123',
  players: [
    { id: 'socket_id_123', name: 'Sciadi', isHost: true },
    { id: 'socket_id_456', name: 'Mario', isHost: false }
  ],
  gameState: 'waiting',  // waiting | playing | finished
  config: {
    numTurns: 4,
    prompts: ['Chi', 'Cosa fa', 'Dove', 'Perché']
  },
  currentTurn: 0,
  answers: [
    [ // Turno 0
      { playerId: '123', playerName: 'Sciadi', answer: 'Superman' },
      { playerId: '456', playerName: 'Mario', answer: 'Batman' }
    ],
    [ // Turno 1
      ...
    ]
  ],
  stories: []  // Popolato alla fine
}
```

**Perché in memoria?**

- ✅ Velocissimo: nessuna latenza database
- ✅ Semplice: nessun setup DB necessario
- ✅ Sufficiente: le partite durano pochi minuti
- ⚠️ Limitazione: se il server riavvia, le stanze si perdono (OK per MVP)

**Futura evoluzione:**

- Redis per persistence
- Database per salvare storie preferite
- Statistiche e classifiche

---

## 🔐 Sicurezza e Validazione

### Backend Validation

Il server **non si fida mai del client**:

```javascript
socket.on("start_game", () => {
  const room = rooms.get(socket.data.roomCode);

  // Validazioni:
  if (!room) return socket.emit("error", { message: "Stanza non trovata" });
  if (room.hostId !== socket.id)
    return socket.emit("error", { message: "Solo l'host..." });
  if (room.players.length < 4)
    return socket.emit("error", { message: "Min 4 giocatori" });
  if (room.gameState !== "waiting")
    return socket.emit("error", { message: "Già iniziata" });

  // Solo SE tutte le validazioni passano...
  room.gameState = "playing";
  // ...
});
```

### CORS Configuration

```javascript
// Backend
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5174", "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});
```

**Cosa fa CORS?**

- Previene richieste da domini non autorizzati
- In produzione: sostituisci con il tuo dominio reale

---

## 📈 Scalabilità Futura

### Limitazioni Attuali

- State in memoria (non sopravvive a restart)
- Un solo server (no load balancing)
- Stanze limitate dalla RAM del server

### Possibili Miglioramenti

**1. Redis per State Persistence**

```javascript
const redis = require("redis");
const client = redis.createClient();

// Salva stanza
await client.set(`room:${roomCode}`, JSON.stringify(room));

// Recupera stanza
const room = JSON.parse(await client.get(`room:${roomCode}`));
```

**2. Socket.io con Redis Adapter (Multiple Servers)**

```javascript
const { createAdapter } = require("@socket.io/redis-adapter");

io.adapter(createAdapter(redisClient, redisClient.duplicate()));

// Ora puoi avere più server Node.js che condividono le rooms!
```

**3. Database per Persistence**

- PostgreSQL / MongoDB per storie salvate
- Statistiche giocatori
- Classifiche globali

---

## 🎓 Conclusione

PartyStory è un esempio di **architettura real-time moderna** che combina:

✅ **Client-side rendering** con React  
✅ **Comunicazione bidirezionale** con WebSocket/Socket.io  
✅ **Backend event-driven** con Node.js  
✅ **Containerizzazione** con Docker  
✅ **Development workflow ottimizzato** con hot reload

L'architettura è:

- **Semplice**: Poche dipendenze, facile da capire
- **Efficace**: Latenza minima, esperienza fluida
- **Scalabile**: Facile aggiungere feature
- **Modulare**: Ogni componente ha responsabilità chiare

Questa è la base solida su cui costruire il tuo party game multiplayer! 🎮🚀
