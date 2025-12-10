# 🎮 Progetto: PartyStory --- Web App Multiplayer Realtime

## 📌 Descrizione Generale

PartyStory è una **web app multiplayer** pensata per essere utilizzata
sia da desktop che da mobile.\
La piattaforma permette di giocare a giochi di creatività e party games
in tempo reale.\
La prima modalità implementata è **Chi -- Cosa Fa -- Quando -- Perché**,
un gioco divertente e veloce che genera storie assurde create dai
giocatori stessi.

La piattaforma è progettata in modo modulare per poter aggiungere
facilmente **nuove modalità di gioco** in futuro.

---

# 🧱 Architettura Tecnica

## 🌐 Frontend

- **Tecnologia:** React + Vite (o Next.js, opzionale)
- **Design:** UI semplice, colorata, animata, divertente
- **Mobile-first:** Layout responsive per smartphone e tablet
- **Librerie consigliate:**
  - Framer Motion → animazioni fluide e divertenti
  - TailwindCSS → stile rapido e coerente
  - Web Speech API → sintesi vocale integrata

---

## 🖥 Backend

- **Tecnologia:** Node.js
- **Realtime:** Socket.io
- **Gestione stanze:** integrata tramite room ID
- **Database:** opzionale (per la prima versione non necessario)
- **Scalabilità futura:**
  - Redis come eventuale store per sessioni e partite

---

# 🎮 Modalità di Gioco: Storia Assurda

### 👥 Numero Giocatori

- Minimo: **4**
- Massimo: **8**

### 📄 Flusso di gioco

1.  L'host crea una stanza
2.  Gli altri si uniscono tramite codice stanza
3.  In pre-partita si seleziona:
    - Numero di turni (da 4 a 8)
    - Titolo dei prompt (es. "Chi", "Cosa fa", "Dove", ecc.)
4.  Ogni giocatore compila la frase del turno
5.  Alla fine del turno le risposte vengono mescolate e passate ad altri
    giocatori
6.  Alla fine dei turni, il server ricompone le storie complete
7.  Tutti visualizzano la storia **un pezzo alla volta** con animazioni
8.  Voce narrante legge la storia usando la sintesi vocale del browser

---

# 🎨 UI / UX

## 🎯 Obiettivi

- Divertente
- Colorata ma non caotica
- Animazioni brevi, morbide e piacevoli
- Pochi elementi per evitare confusione

## 📱 Comportamento Mobile

### Requisiti Fondamentali (OBBLIGATORI)

- **Layout Responsive**: Design che si adatta automaticamente a tutte le dimensioni di schermo
- **Tutto centrato in verticale**: Layout ottimizzato per orientamento portrait
- **Input grandi e facili da usare**: Minimo 44x44px per elementi touch
- **Font leggibili**: Dimensioni minime 16px per evitare zoom automatico su iOS
- **Animazioni leggere**: Ridotte o disabilitate su dispositivi con performance limitate
- **Viewport Meta Tag**: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`

### Breakpoint Responsive

- **Mobile Small**: < 640px
- **Mobile/Tablet**: 640px - 768px
- **Tablet/Desktop**: 768px - 1024px
- **Desktop Large**: > 1024px

### Test Compatibilità

- ✅ Safari iOS (iPhone)
- ✅ Chrome Android
- ✅ Chrome Desktop
- ✅ Firefox Desktop
- ✅ Safari macOS

## ✨ Elementi animati

- Transizioni fra turni
- Apparizione dei pezzi di storia
- Timer del turno
- Popup finali

---

# 🔊 Sintesi Vocale (Frontend)

La storia viene letta a tutti gli utenti tramite Web Speech API:

    const speak = (text) => {
      const s = new SpeechSynthesisUtterance(text);
      s.lang = "it-IT";
      s.rate = 1;
      s.pitch = 1;
      speechSynthesis.speak(s);
    };

---

# 🔌 Specifiche Socket.io

### Eventi principali

- `create_room`\
- `join_room`\
- `start_game`\
- `send_answer`\
- `turn_completed`\
- `distribute_answers`\
- `stories_ready`\
- `disconnect`

---

# 🔧 Struttura file del progetto

    /partystory
     ├── backend
     │    ├── server.js
     │    └── socket-handlers.js
     ├── frontend
     │    ├── src
     │    │   ├── components
     │    │   ├── pages
     │    │   ├── hooks
     │    │   └── styles
     │    └── index.html
     └── README.md

---

# 🚀 Scalabilità & Modalità Future

La piattaforma è costruita per accogliere nuove modalità di gioco, ad
esempio: - Disegno & Indovina - Quiz veloci - Storia collaborativa -
Meme generator

Ogni modalità viene gestita come un **modulo separato** con: - proprio
frontend - proprio socket handler - propria logica

---

# 📝 Licenza & Linee Guida

- Open source consigliato (MIT)
- Pulizia del codice
- Modularità
- Facilità d'estensione

---

# 🧩 Stato del Progetto

Documento iniziale delle specifiche tecniche.\
Pronto per iniziare lo sviluppo.
