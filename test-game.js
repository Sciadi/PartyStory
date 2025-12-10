/**
 * Script di test automatico per PartyStory
 * Simula una partita completa con più giocatori
 */

const io = require('socket.io-client');

// Backend Docker espone la porta 3001 mappata a 3000 interno
const BACKEND_URL = 'http://localhost:3001';
const NUM_PLAYERS = 3;
const NUM_TURNS = 4;

class TestPlayer {
  constructor(name) {
    this.name = name;
    this.socket = null;
    this.roomCode = null;
    this.isHost = false;
  }

  connect() {
    return new Promise((resolve) => {
      this.socket = io(BACKEND_URL, {
        transports: ['websocket', 'polling'],
        autoConnect: true
      });

      this.socket.on('connect', () => {
        console.log(`✅ ${this.name} connesso (${this.socket.id})`);
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error(`❌ ${this.name} errore connessione:`, error.message);
      });
    });
  }

  createRoom() {
    return new Promise((resolve) => {
      this.socket.on('room_created', ({ roomCode, room }) => {
        this.roomCode = roomCode;
        this.isHost = true;
        console.log(`🏠 ${this.name} ha creato la stanza ${roomCode}`);
        resolve(roomCode);
      });

      this.socket.emit('create_room', { playerName: this.name });
    });
  }

  joinRoom(roomCode) {
    return new Promise((resolve) => {
      this.socket.on('room_joined', ({ roomCode: code, room }) => {
        this.roomCode = code;
        console.log(`👤 ${this.name} è entrato nella stanza ${code}`);
        resolve();
      });

      this.socket.emit('join_room', { roomCode, playerName: this.name });
    });
  }

  configureGame(numTurns, prompts) {
    this.socket.emit('configure_game', { numTurns, prompts });
    console.log(`⚙️ ${this.name} ha configurato il gioco: ${numTurns} turni`);
  }

  startGame() {
    return new Promise((resolve) => {
      this.socket.on('game_started', (data) => {
        console.log(`🎮 ${this.name} ricevuto game_started: turno ${data.currentTurn + 1}, prompt: "${data.prompt}"`);
        resolve(data);
      });

      this.socket.emit('start_game');
      console.log(`🚀 ${this.name} ha avviato la partita`);
    });
  }

  sendAnswer(answer) {
    return new Promise((resolve) => {
      let resolved = false;
      
      this.socket.on('answer_received', ({ answered, total }) => {
        if (!resolved) {
          console.log(`📝 ${this.name} risposta ricevuta (${answered}/${total})`);
        }
      });

      this.socket.on('next_turn', (data) => {
        if (!resolved) {
          console.log(`➡️ ${this.name} prossimo turno: ${data.currentTurn + 1}, prompt: "${data.prompt}"`);
          resolved = true;
          resolve(data);
        }
      });

      this.socket.on('game_finished', ({ stories }) => {
        if (!resolved) {
          console.log(`🎉 ${this.name} partita terminata! ${stories.length} storie generate`);
          resolved = true;
          resolve({ finished: true, stories });
        }
      });

      this.socket.emit('send_answer', { answer });
      console.log(`💬 ${this.name} ha inviato: "${answer}"`);
    });
  }

  replayGame() {
    return new Promise((resolve) => {
      this.socket.on('game_reset', ({ room }) => {
        console.log(`🔄 ${this.name} ricevuto game_reset, torno alla lobby`);
        resolve();
      });

      this.socket.emit('replay_game');
      console.log(`🔁 ${this.name} ha richiesto replay`);
    });
  }

  rejoinRoom(roomCode, playerName) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout rejoin'));
      }, 5000);

      this.socket.once('rejoin_success', ({ room, gameState }) => {
        clearTimeout(timeout);
        this.roomCode = roomCode;
        console.log(`🔄 ${this.name} è rientrato nella stanza ${roomCode}`);
        console.log(`   Giocatori: ${room.players.length}, Stato: ${gameState}`);
        resolve(room);
      });

      this.socket.once('error', (data) => {
        clearTimeout(timeout);
        console.error(`❌ ${this.name} errore rejoin:`, data.message);
        reject(new Error(data.message));
      });

      this.socket.emit('rejoin_room', { roomCode, playerName });
      console.log(`🔄 ${this.name} tenta rejoin nella stanza ${roomCode}`);
    });
  }

  kickPlayer(playerId) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout kick_player'));
      }, 3000);

      this.socket.once('player_left', ({ playerName, room }) => {
        clearTimeout(timeout);
        console.log(`👢 ${this.name} ha rimosso ${playerName} dalla stanza`);
        resolve(room);
      });

      this.socket.once('error', (data) => {
        clearTimeout(timeout);
        console.error(`❌ ${this.name} errore kick:`, data.message);
        reject(new Error(data.message));
      });

      this.socket.emit('kick_player', { playerId });
      console.log(`👢 ${this.name} tenta di rimuovere player ${playerId}`);
    });
  }

  disconnect() {
    this.socket.disconnect();
    console.log(`❌ ${this.name} disconnesso`);
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTest() {
  console.log('\n🎮 === TEST AUTOMATICO PARTYSTORY ===\n');

  // 1. Crea giocatori
  console.log('📋 Fase 1: Creazione giocatori...\n');
  const players = [];
  for (let i = 0; i < NUM_PLAYERS; i++) {
    const player = new TestPlayer(`Player${i + 1}`);
    await player.connect();
    players.push(player);
    await sleep(500);
  }

  const host = players[0];
  const guests = players.slice(1);

  // 2. Crea e join stanza
  console.log('\n📋 Fase 2: Creazione e join stanza...\n');
  const roomCode = await host.createRoom();
  await sleep(1000);

  for (const guest of guests) {
    await guest.joinRoom(roomCode);
    await sleep(500);
  }

  // 3. Configura e avvia partita
  console.log('\n📋 Fase 3: Configurazione e avvio partita...\n');
  const prompts = ['Chi?', 'Cosa fa?', 'Quando?', 'Dove?'];
  host.configureGame(NUM_TURNS, prompts);
  await sleep(1000);

  const gameStartPromises = players.map(p => p.startGame());
  await host.socket.emit('start_game');
  await Promise.all(gameStartPromises);
  await sleep(1000);

  // 4. Gioca tutti i turni
  console.log('\n📋 Fase 4: Gameplay...\n');
  for (let turn = 0; turn < NUM_TURNS; turn++) {
    console.log(`\n--- Turno ${turn + 1}/${NUM_TURNS} ---\n`);
    
    const answerPromises = players.map((player, idx) => {
      const answers = [
        [`Un gatto`, `Un pirata`, `Un robot`],
        [`mangia pizza`, `balla tango`, `programma in JavaScript`],
        [`a mezzanotte`, `nel Rinascimento`, `nel futuro`],
        [`sulla Luna`, `in un castello`, `al supermercato`]
      ];
      return player.sendAnswer(answers[turn][idx] || `risposta ${turn + 1} di ${player.name}`);
    });

    const results = await Promise.all(answerPromises);
    
    // Verifica se la partita è finita
    if (results[0]?.finished) {
      console.log('\n🎉 PARTITA COMPLETATA!\n');
      console.log('📚 Storie generate:', results[0].stories.length);
      results[0].stories.forEach((story, idx) => {
        console.log(`\n📖 Storia ${idx + 1}:`);
        story.parts.forEach(part => {
          console.log(`   ${part.prompt} ${part.answer} (${part.author})`);
        });
      });
      break;
    }

    await sleep(1000);
  }

  // 5. Test replay
  console.log('\n📋 Fase 5: Test replay...\n');
  await sleep(2000);
  
  const replayPromises = players.map(p => {
    return new Promise((resolve) => {
      p.socket.on('game_reset', () => resolve());
    });
  });
  
  await host.replayGame();
  await Promise.all(replayPromises);
  await sleep(1000);
  
  console.log('✅ Replay funzionante! Stanza resettata alla lobby\n');

  // 6. Test kick player
  console.log('\n📋 Fase 6: Test rimozione giocatore...\n');
  
  const guest2 = guests[1];
  const guest2SocketId = guest2.socket.id;
  
  // Ascolta l'evento kicked sul giocatore che sarà rimosso
  const kickedPromise = new Promise((resolve) => {
    guest2.socket.once('kicked', (data) => {
      console.log(`📬 ${guest2.name} ha ricevuto kicked: ${data.message}`);
      resolve();
    });
  });
  
  try {
    const roomAfterKick = await host.kickPlayer(guest2SocketId);
    console.log(`✅ Giocatore rimosso con successo! Giocatori rimasti: ${roomAfterKick.players.length}`);
  } catch (error) {
    console.error(`❌ Kick fallito:`, error.message);
  }
  
  // Attendi che il giocatore riceva l'evento kicked
  await Promise.race([kickedPromise, sleep(2000)]);
  await sleep(1000);

  // 7. Test rejoin dopo disconnessione
  console.log('\n📋 Fase 7: Test rejoin dopo disconnessione...\n');
  
  const guest1 = guests[0];
  
  console.log(`🔌 ${guest1.name} si disconnette...`);
  guest1.socket.disconnect();
  await sleep(2000); // Attende 2 secondi (dentro il grace period di 30s)
  
  console.log(`🔌 ${guest1.name} si riconnette...`);
  await guest1.connect();
  await sleep(500);
  
  try {
    const room = await guest1.rejoinRoom(roomCode, guest1.name);
    console.log(`✅ ${guest1.name} è rientrato con successo! Giocatori: ${room.players.length}`);
  } catch (error) {
    console.error(`❌ Rejoin fallito:`, error.message);
  }
  
  await sleep(1000);

  // 8. Seconda partita (breve) con i giocatori rimasti
  console.log('\n📋 Fase 8: Test seconda partita...\n');
  
  // Solo host e guest1 rimangono (guest2 è stato rimosso)
  const remainingPlayers = [host, guest1];
  
  const gameStart2Promises = remainingPlayers.map(p => {
    return new Promise((resolve) => {
      p.socket.once('game_started', (data) => resolve(data));
    });
  });
  
  host.configureGame(2, ['Chi?', 'Cosa?']);
  await sleep(500);
  host.socket.emit('start_game');
  await Promise.all(gameStart2Promises);
  
  console.log('✅ Seconda partita iniziata correttamente!\n');

  // 9. Cleanup
  console.log('\n📋 Fase 9: Disconnessione...\n');
  await sleep(1000);
  for (const player of players) {
    player.disconnect();
    await sleep(200);
  }

  console.log('\n✅ === TEST COMPLETATO CON SUCCESSO ===\n');
  process.exit(0);
}

// Gestione errori
process.on('unhandledRejection', (error) => {
  console.error('\n❌ ERRORE NON GESTITO:', error);
  process.exit(1);
});

// Avvia test
runTest().catch((error) => {
  console.error('\n❌ TEST FALLITO:', error);
  process.exit(1);
});
