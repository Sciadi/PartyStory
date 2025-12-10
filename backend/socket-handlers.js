// Gestione dello stato delle stanze di gioco
const rooms = new Map();

/**
 * Genera un codice stanza casuale
 */
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

/**
 * Crea una nuova stanza
 */
function createRoom(roomCode, hostId) {
  return {
    code: roomCode,
    hostId,
    players: [],
    gameState: 'waiting', // waiting, playing, finished
    config: {
      numTurns: 5,
      prompts: ['Chi?', 'Cosa fa?', 'Quando?', 'Dove?', 'Perché?']
    },
    currentTurn: 0,
    answers: [], // Array di array, uno per ogni turno
    stories: []
  };
}

/**
 * Setup di tutti gli handler Socket.io
 */
export function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`✅ Nuovo client connesso: ${socket.id}`);

    /**
     * Evento: Creazione stanza
     */
    socket.on('create_room', ({ playerName }) => {
      const roomCode = generateRoomCode();
      const room = createRoom(roomCode, socket.id);
      
      const player = {
        id: socket.id,
        name: playerName,
        isHost: true
      };
      
      room.players.push(player);
      rooms.set(roomCode, room);
      
      socket.join(roomCode);
      socket.data.roomCode = roomCode;
      socket.data.playerName = playerName;
      
      socket.emit('room_created', {
        roomCode,
        player,
        room: getRoomInfo(room)
      });
      
      console.log(`🏠 Stanza creata: ${roomCode} by ${playerName}`);
    });

    /**
     * Evento: Unirsi a una stanza
     */
    socket.on('join_room', ({ roomCode, playerName }) => {
      const room = rooms.get(roomCode);
      
      if (!room) {
        socket.emit('error', { message: 'Stanza non trovata' });
        return;
      }
      
      if (room.gameState !== 'waiting') {
        socket.emit('error', { message: 'Partita già iniziata' });
        return;
      }
      
      if (room.players.length >= 8) {
        socket.emit('error', { message: 'Stanza piena (max 8 giocatori)' });
        return;
      }
      
      const player = {
        id: socket.id,
        name: playerName,
        isHost: false
      };
      
      room.players.push(player);
      socket.join(roomCode);
      socket.data.roomCode = roomCode;
      socket.data.playerName = playerName;
      
      socket.emit('room_joined', {
        roomCode,
        player,
        room: getRoomInfo(room)
      });
      
      // Notifica tutti i giocatori nella stanza
      io.to(roomCode).emit('player_joined', {
        player,
        room: getRoomInfo(room)
      });
      
      console.log(`👤 ${playerName} si è unito alla stanza ${roomCode}`);
    });

    /**
     * Evento: Rimuovi un giocatore dalla stanza (solo host)
     */
    socket.on('kick_player', ({ playerId }) => {
      const roomCode = socket.data.roomCode;
      const room = rooms.get(roomCode);
      
      if (!room) {
        socket.emit('error', { message: 'Stanza non trovata' });
        return;
      }
      
      // Verifica che il richiedente sia l'host
      const requester = room.players.find(p => p.id === socket.id);
      if (!requester || !requester.isHost) {
        socket.emit('error', { message: 'Solo l\'host può rimuovere giocatori' });
        return;
      }
      
      // Trova il giocatore da rimuovere
      const playerToKick = room.players.find(p => p.id === playerId);
      if (!playerToKick) {
        socket.emit('error', { message: 'Giocatore non trovato' });
        return;
      }
      
      // Non può rimuovere se stesso
      if (playerToKick.id === socket.id) {
        socket.emit('error', { message: 'Non puoi rimuovere te stesso' });
        return;
      }
      
      // Rimuovi il giocatore
      room.players = room.players.filter(p => p.id !== playerId);
      
      // Notifica il giocatore rimosso
      io.to(playerId).emit('kicked', { 
        message: 'Sei stato rimosso dalla stanza dall\'host' 
      });
      
      // Fai uscire il giocatore dalla room socket
      const kickedSocket = io.sockets.sockets.get(playerId);
      if (kickedSocket) {
        kickedSocket.leave(roomCode);
        kickedSocket.data.roomCode = null;
        kickedSocket.data.playerName = null;
      }
      
      // Notifica tutti i giocatori rimanenti
      io.to(roomCode).emit('player_left', {
        playerId,
        playerName: playerToKick.name,
        room: getRoomInfo(room)
      });
      
      console.log(`👢 ${playerToKick.name} è stato rimosso dalla stanza ${roomCode} dall'host`);
    });

    /**
     * Evento: Riconnessione a una stanza esistente
     */
    socket.on('rejoin_room', ({ roomCode, playerName }) => {
      console.log(`🔄 Tentativo rejoin: ${playerName} -> ${roomCode}`);
      console.log(`🏠 Stanze attive:`, Array.from(rooms.keys()));
      
      const room = rooms.get(roomCode);
      
      if (!room) {
        console.log(`❌ Stanza ${roomCode} non trovata`);
        socket.emit('error', { message: 'Stanza non trovata' });
        return;
      }

      // Cerca il giocatore nella stanza
      const existingPlayer = room.players.find(p => p.name === playerName);
      
      if (existingPlayer) {
        // Aggiorna l'ID del socket per il giocatore esistente
        existingPlayer.id = socket.id;
        // Rimuovi il flag di disconnessione
        delete existingPlayer.disconnectedAt;
        
        // Unisciti alla stanza socket
        socket.join(roomCode);
        socket.data.roomCode = roomCode;
        socket.data.playerName = playerName;
        
        console.log(`🔄 ${playerName} si è riconnesso alla stanza ${roomCode}`);
        
        // Invia lo stato aggiornato
        socket.emit('rejoin_success', {
          room: getRoomInfo(room),
          gameState: room.gameState
        });
        
        // Notifica gli altri giocatori
        socket.to(roomCode).emit('player_rejoined', {
          playerName,
          room: getRoomInfo(room)
        });
      } else {
        // Il giocatore non è nella stanza, fallo unire normalmente
        socket.emit('error', { message: 'Giocatore non trovato nella stanza' });
      }
    });

    /**
     * Evento: Configurazione partita
     */
    socket.on('configure_game', ({ numTurns, prompts }) => {
      console.log(`⚙️ configure_game ricevuto da socket ${socket.id}`);
      console.log(`⚙️ socket.data:`, socket.data);
      console.log(`⚙️ socket.rooms:`, Array.from(socket.rooms));
      
      // Trova il roomCode dalle rooms del socket (escludendo la room personale del socket)
      const socketRooms = Array.from(socket.rooms).filter(r => r !== socket.id);
      const roomCode = socket.data.roomCode || socketRooms[0];
      
      console.log(`⚙️ roomCode trovato:`, roomCode);
      
      if (!roomCode) {
        socket.emit('error', { message: 'Non sei in nessuna stanza' });
        return;
      }
      
      // Aggiorna socket.data se era vuoto
      if (!socket.data.roomCode) {
        socket.data.roomCode = roomCode;
      }
      
      const room = rooms.get(roomCode);
      
      console.log(`⚙️ room trovata:`, !!room);
      console.log(`⚙️ room.hostId:`, room?.hostId);
      console.log(`⚙️ config ricevuta:`, { numTurns, prompts });
      
      if (!room || room.hostId !== socket.id) {
        console.log('❌ configure_game: permesso negato');
        socket.emit('error', { message: 'Solo l\'host pu\u00f2 configurare la partita' });
        return;
      }
      
      room.config = { numTurns, prompts };
      
      console.log(`⚙️ Configurazione salvata:`, room.config);
      
      io.to(roomCode).emit('game_configured', {
        config: room.config
      });
      
      console.log(`⚙️ Configurazione partita aggiornata in ${roomCode}`);
    });

    /**
     * Evento: Avvio partita
     */
    socket.on('start_game', () => {
      // Trova il roomCode dalle rooms del socket (escludendo la room personale del socket)
      const socketRooms = Array.from(socket.rooms).filter(r => r !== socket.id);
      const roomCode = socket.data.roomCode || socketRooms[0];
      
      // Aggiorna socket.data se era vuoto
      if (!roomCode) {
        socket.emit('error', { message: 'Non sei in nessuna stanza' });
        return;
      }
      
      if (!socket.data.roomCode) {
        socket.data.roomCode = roomCode;
      }
      
      const room = rooms.get(roomCode);
      
      if (!room || room.hostId !== socket.id) {
        socket.emit('error', { message: 'Solo l\'host può avviare la partita' });
        return;
      }
      
      if (room.players.length < 2) {
        socket.emit('error', { message: 'Servono almeno 2 giocatori per iniziare' });
        return;
      }
      
      room.gameState = 'playing';
      room.currentTurn = 0;
      room.answers = [];
      
      console.log(`🎮 Partita iniziata in ${roomCode}`);
      console.log(`📋 Config numTurns: ${room.config.numTurns}`);
      console.log(`📋 Config prompts:`, room.config.prompts);
      console.log(`❓ Primo prompt (index 0):`, room.config.prompts[0]);
      
      const gameStartedData = {
        currentTurn: 0,
        prompt: room.config.prompts[0],
        totalTurns: room.config.numTurns
      };
      
      console.log(`🚀 Emetto game_started a room ${roomCode}:`, gameStartedData);
      io.to(roomCode).emit('game_started', gameStartedData);
      console.log(`✅ game_started emesso`);
    });

    /**
     * Evento: Invio risposta
     */
    socket.on('send_answer', ({ answer }) => {
      const roomCode = socket.data.roomCode;
      const room = rooms.get(roomCode);
      
      if (!room || room.gameState !== 'playing') {
        return;
      }
      
      // Inizializza l'array delle risposte per il turno corrente se necessario
      if (!room.answers[room.currentTurn]) {
        room.answers[room.currentTurn] = [];
      }
      
      // Salva la risposta
      room.answers[room.currentTurn].push({
        playerId: socket.id,
        playerName: socket.data.playerName,
        answer
      });
      
      // Notifica la stanza del progresso
      io.to(roomCode).emit('answer_received', {
        playerId: socket.id,
        answered: room.answers[room.currentTurn].length,
        total: room.players.length
      });
      
      // Controlla se tutti hanno risposto
      if (room.answers[room.currentTurn].length === room.players.length) {
        handleTurnComplete(io, roomCode, room);
      }
    });

    /**
     * Evento: Disconnessione
     */
    socket.on('disconnect', () => {
      const roomCode = socket.data.roomCode;
      const playerName = socket.data.playerName;
      
      console.log(`❌ Client disconnesso: ${socket.id}${playerName ? ` (${playerName})` : ''}`);
      
      if (roomCode) {
        const room = rooms.get(roomCode);
        
        if (room) {
          // NON rimuovere subito il giocatore, marca come disconnesso
          // e dai 30 secondi per riconnettersi
          const player = room.players.find(p => p.id === socket.id);
          
          if (player) {
            player.disconnectedAt = Date.now();
            console.log(`⏳ ${playerName} disconnesso, attendo 30s per riconnessione...`);
            
            // Dopo 30 secondi, se non si è riconnesso, rimuovilo
            setTimeout(() => {
              const currentRoom = rooms.get(roomCode);
              if (!currentRoom) return;
              
              const stillDisconnected = currentRoom.players.find(
                p => p.name === playerName && p.disconnectedAt === player.disconnectedAt
              );
              
              if (stillDisconnected) {
                console.log(`🚪 ${playerName} non si è riconnesso, lo rimuovo dalla stanza ${roomCode}`);
                
                // Rimuovi il giocatore
                currentRoom.players = currentRoom.players.filter(p => p.name !== playerName);
                
                // Se era l'host e ci sono altri giocatori, assegna un nuovo host
                if (currentRoom.hostId === socket.id && currentRoom.players.length > 0) {
                  currentRoom.hostId = currentRoom.players[0].id;
                  currentRoom.players[0].isHost = true;
                  
                  io.to(roomCode).emit('new_host', {
                    hostId: currentRoom.hostId,
                    hostName: currentRoom.players[0].name
                  });
                }
                
                // Se non ci sono più giocatori, elimina la stanza
                if (currentRoom.players.length === 0) {
                  rooms.delete(roomCode);
                  console.log(`🗑️ Stanza ${roomCode} eliminata (vuota)`);
                } else {
                  // Notifica gli altri giocatori
                  io.to(roomCode).emit('player_left', {
                    playerId: socket.id,
                    playerName,
                    room: getRoomInfo(currentRoom)
                  });
                }
              }
            }, 30000); // 30 secondi
          }
        }
      }
    });

    /**
     * Evento: Rigioca - resetta la partita mantenendo i giocatori
     */
    socket.on('replay_game', () => {
      const roomCode = socket.data.roomCode;
      const room = rooms.get(roomCode);

      console.log(`🔄 replay_game ricevuto da ${socket.id}`);
      console.log(`🔄 socket.data.roomCode:`, roomCode);
      console.log(`🔄 room trovata:`, !!room);
      console.log(`🔄 socket.rooms:`, Array.from(socket.rooms));

      if (!room) {
        socket.emit('error', { message: 'Stanza non trovata' });
        return;
      }

      // Solo l'host può avviare una nuova partita
      if (socket.id !== room.hostId) {
        socket.emit('error', { message: 'Solo l\'host può riavviare il gioco' });
        return;
      }

      // Resetta lo stato del gioco ma MANTIENE la configurazione
      room.gameState = 'waiting';
      room.currentTurn = 0;
      room.answers = [];
      room.stories = [];
      // NON resettare room.config - manteniamo la configurazione precedente

      console.log(`🔄 Partita resettata in ${roomCode}`);
      console.log(`⚙️ Config mantenuta:`, JSON.stringify(room.config, null, 2));

      // Notifica tutti i giocatori che si torna alla lobby
      io.to(roomCode).emit('game_reset', {
        room: getRoomInfo(room)
      });
    });
  });
}

/**
 * Gestisce il completamento di un turno
 */
function handleTurnComplete(io, roomCode, room) {
  console.log(`✅ Turno ${room.currentTurn + 1} completato in ${roomCode}`);
  
  io.to(roomCode).emit('turn_completed', {
    turnNumber: room.currentTurn
  });
  
  // Passa al turno successivo o termina la partita
  room.currentTurn++;
  
  if (room.currentTurn < room.config.numTurns) {
    // Inizia il turno successivo
    setTimeout(() => {
      io.to(roomCode).emit('next_turn', {
        currentTurn: room.currentTurn,
        prompt: room.config.prompts[room.currentTurn],
        totalTurns: room.config.numTurns
      });
    }, 2000);
  } else {
    // Partita terminata, genera le storie
    generateStories(room);
    console.log(`📚 Storie generate per ${roomCode}:`, JSON.stringify(room.stories, null, 2));
    
    io.to(roomCode).emit('game_finished', {
      stories: room.stories
    });
    console.log(`✅ Evento game_finished inviato a tutti i giocatori in ${roomCode}`);
    
    room.gameState = 'finished';
    console.log(`🎉 Partita terminata in ${roomCode}`);
  }
}

/**
 * Genera le storie combinando le risposte
 */
function generateStories(room) {
  const numPlayers = room.players.length;
  room.stories = [];
  
  // Per ogni giocatore, crea una storia prendendo risposte da giocatori diversi
  for (let i = 0; i < numPlayers; i++) {
    const story = {
      parts: []
    };
    
    // Per ogni turno, prendi la risposta del giocatore corrispondente (ruotato)
    for (let turn = 0; turn < room.config.numTurns; turn++) {
      const playerIndex = (i + turn) % numPlayers;
      const answer = room.answers[turn][playerIndex];
      
      story.parts.push({
        prompt: room.config.prompts[turn],
        answer: answer.answer,
        author: answer.playerName
      });
    }
    
    room.stories.push(story);
  }
}

/**
 * Restituisce le informazioni della stanza (senza dati sensibili)
 */
function getRoomInfo(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    players: room.players,
    gameState: room.gameState,
    config: room.config,
    currentTurn: room.currentTurn,
    playerCount: room.players.length
  };
}
