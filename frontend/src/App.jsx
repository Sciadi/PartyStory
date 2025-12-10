import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Home from './pages/Home'
import Lobby from './pages/Lobby'
import Game from './pages/Game'
import Results from './pages/Results'
import { useSocket } from './hooks/useSocket'

function App() {
  const [currentPage, setCurrentPage] = useState('home') // home, lobby, game, results
  const [roomCode, setRoomCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [isHost, setIsHost] = useState(false)
  const [room, setRoom] = useState(null)
  const [stories, setStories] = useState([])
  const [isReconnecting, setIsReconnecting] = useState(false)
  const [currentTurnData, setCurrentTurnData] = useState(null)
  
  const socket = useSocket()

  // Debug: esponi socket globalmente
  useEffect(() => {
    if (socket) {
      window.debugSocket = socket
      console.log('🐛 Socket esposto in window.debugSocket per debug')
    }
  }, [socket])

  // Carica stato da localStorage e gestisci riconnessione
  useEffect(() => {
    if (!socket) return

    // Controlla prima se c'è una sessione salvata
    const savedSession = localStorage.getItem('partyStorySession')
    
    // Poi controlla l'URL
    const urlParams = new URLSearchParams(window.location.search)
    const urlRoomCode = urlParams.get('room')
    
    // Se c'è una sessione salvata, prova a riconnettersi
    // (ha priorità sull'URL perché significa che l'utente era già in una stanza)
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession)
        const sessionAge = Date.now() - session.timestamp
        
        // Sessione valida per 2 ore
        if (sessionAge < 2 * 60 * 60 * 1000) {
          console.log('🔄 Recupero sessione salvata:', session)
          
          // Pulisci il parametro URL se presente (per evitare confusione)
          if (urlRoomCode) {
            console.log('🧹 Rimuovo parametro ?room dall\'URL')
            window.history.replaceState({}, '', window.location.pathname)
          }
          
          setRoomCode(session.roomCode)
          setPlayerName(session.playerName)
          setIsHost(session.isHost)
          setIsReconnecting(true)
          
          // Attendi che il socket sia connesso (max 10 secondi)
          let attempts = 0
          const maxAttempts = 20
          
          const attemptRejoin = () => {
            attempts++
            
            if (socket.connected) {
              console.log('✅ Socket connesso, tentativo rejoin...')
              socket.emit('rejoin_room', {
                roomCode: session.roomCode,
                playerName: session.playerName
              })
            } else if (attempts < maxAttempts) {
              console.log(`⏳ Socket non ancora connesso, attendo... (${attempts}/${maxAttempts})`)
              setTimeout(attemptRejoin, 500)
            } else {
              console.log('❌ Timeout connessione socket')
              setIsReconnecting(false)
              localStorage.removeItem('partyStorySession')
              alert('Impossibile connettersi al server. Riprova più tardi.')
            }
          }
          
          attemptRejoin()
        } else {
          // Sessione scaduta
          console.log('⏰ Sessione scaduta, rimuovo')
          localStorage.removeItem('partyStorySession')
          
          // Se c'è un codice stanza nell'URL, usalo (nuovo invito)
          if (urlRoomCode) {
            console.log('📧 Nuovo invito da URL:', urlRoomCode)
            setRoomCode(urlRoomCode.toUpperCase())
          }
        }
      } catch (e) {
        console.error('Errore nel recupero della sessione:', e)
        localStorage.removeItem('partyStorySession')
        
        // Se c'è un codice stanza nell'URL, usalo
        if (urlRoomCode) {
          setRoomCode(urlRoomCode.toUpperCase())
        }
      }
    } else if (urlRoomCode) {
      // Nessuna sessione salvata ma c'è un invito nell'URL
      console.log('📧 Invito da URL:', urlRoomCode)
      setRoomCode(urlRoomCode.toUpperCase())
    }
  }, [socket])

  // Salva lo stato in localStorage quando cambia
  useEffect(() => {
    if (roomCode && playerName) {
      const session = {
        roomCode,
        playerName,
        isHost,
        currentPage,
        timestamp: Date.now()
      }
      localStorage.setItem('partyStorySession', JSON.stringify(session))
    }
  }, [roomCode, playerName, isHost, currentPage])

  // Gestisci il ritorno all'app su mobile (visibility change)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && socket && roomCode && playerName) {
        console.log('📱 App tornata visibile, verifico connessione...')
        
        // Se il socket è disconnesso, riconnetti
        if (!socket.connected) {
          console.log('🔄 Socket disconnesso, riconnetto...')
          socket.connect()
        }
        
        // Verifica che siamo ancora nella room
        const savedSession = localStorage.getItem('partyStorySession')
        if (savedSession) {
          try {
            const session = JSON.parse(savedSession)
            const sessionAge = Date.now() - session.timestamp
            
            // Se la sessione è recente (< 30 minuti), ricollega
            if (sessionAge < 30 * 60 * 1000) {
              console.log('🔗 Verifica stato room...')
              socket.emit('rejoin_room', {
                roomCode: session.roomCode,
                playerName: session.playerName
              })
            }
          } catch (e) {
            console.error('Errore nel ripristino della sessione:', e)
          }
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [socket, roomCode, playerName])

  // Gestione eventi socket
  useEffect(() => {
    if (!socket) return

    console.log('🔌 Registro listener socket in App')

    // Rimuovi eventuali listener precedenti prima di registrare quelli nuovi
    // per evitare duplicati
    socket.off('room_created')
    socket.off('room_joined')
    socket.off('player_joined')
    socket.off('player_left')
    socket.off('game_started')
    socket.off('game_finished')
    socket.off('game_reset')
    socket.off('rejoin_success')
    socket.off('kicked')
    socket.off('error')

    socket.on('room_created', ({ roomCode, player, room }) => {
      setRoomCode(roomCode)
      setIsHost(true)
      setRoom(room)
      setCurrentPage('lobby')
    })

    socket.on('room_joined', ({ roomCode, player, room }) => {
      setRoomCode(roomCode)
      setIsHost(false)
      setRoom(room)
      setCurrentPage('lobby')
    })

    socket.on('player_joined', ({ player, room }) => {
      setRoom(room)
    })

    socket.on('player_left', ({ playerId, playerName, room }) => {
      setRoom(room)
    })

    socket.on('game_started', (data) => {
      console.log('🎮 App: game_started ricevuto', data)
      console.log('🎮 App: Imposto currentTurnData e cambio pagina')
      setCurrentTurnData(data)
      setCurrentPage('game')
      console.log('🎮 App: Comando setCurrentPage("game") eseguito')
    })

    socket.on('game_finished', ({ stories }) => {
      console.log('🎉 Storie ricevute:', stories)
      setStories(stories)
      setCurrentPage('results')
    })

    socket.on('game_reset', ({ room }) => {
      console.log('🔄 Partita resettata, torno alla lobby')
      setRoom(room)
      setStories([])
      setCurrentTurnData(null)
      setCurrentPage('lobby')
    })

    socket.on('rejoin_success', ({ room, gameState }) => {
      console.log('✅ Riconnessione riuscita:', gameState)
      setRoom(room)
      setIsReconnecting(false)
      
      // Recupera la pagina salvata in localStorage
      const savedSession = localStorage.getItem('partyStorySession')
      let savedPage = null
      if (savedSession) {
        try {
          const session = JSON.parse(savedSession)
          savedPage = session.currentPage
          console.log('📄 Pagina salvata:', savedPage)
        } catch (e) {
          console.error('Errore nel recupero della pagina salvata:', e)
        }
      }
      
      // Porta l'utente alla pagina salvata se disponibile, altrimenti usa gameState
      if (savedPage && (gameState === 'waiting' || savedPage === 'lobby')) {
        // Se eravamo in lobby e il gioco è in waiting, torna alla lobby
        setCurrentPage('lobby')
      } else if (gameState === 'waiting') {
        setCurrentPage('lobby')
      } else if (gameState === 'playing') {
        setCurrentPage('game')
      } else if (gameState === 'finished') {
        setCurrentPage('results')
        if (room.stories) {
          setStories(room.stories)
        }
      }
    })

    socket.on('kicked', ({ message }) => {
      console.log('👢 Rimosso dalla stanza:', message)
      localStorage.removeItem('partyStorySession')
      setCurrentPage('home')
      setRoomCode('')
      setPlayerName('')
      setIsHost(false)
      setRoom(null)
      alert(message)
    })

    socket.on('error', ({ message }) => {
      console.log('❌ Errore ricevuto:', message)
      setIsReconnecting(false)
      
      // Se errore di riconnessione, pulisci la sessione e torna alla home
      if (message.includes('Stanza non trovata') || message.includes('non trovato')) {
        console.log('🧹 Pulizia sessione e ritorno alla home')
        localStorage.removeItem('partyStorySession')
        setCurrentPage('home')
        setRoomCode('')
        setPlayerName('')
        setIsHost(false)
        setRoom(null)
        alert('La stanza non esiste più. Probabilmente è stata chiusa o il server è stato riavviato.')
      } else {
        alert(message)
      }
    })

    // NON facciamo cleanup dei listener - devono rimanere attivi per tutta la sessione
    // Il cleanup causerebbe la rimozione dei listener senza re-registrarli
  }, [socket, currentPage]) // Aggiungiamo currentPage per ri-registrare i listener quando cambia pagina

  const handleCreateRoom = (name) => {
    setPlayerName(name)
    socket.emit('create_room', { playerName: name })
  }

  const handleJoinRoom = (code, name) => {
    setPlayerName(name)
    socket.emit('join_room', { roomCode: code, playerName: name })
  }

  const handleLeaveRoom = () => {
    // Pulisci la sessione salvata
    localStorage.removeItem('partyStorySession')
    setCurrentPage('home')
    setRoomCode('')
    setPlayerName('')
    setRoom(null)
    setIsHost(false)
    setStories([])
  }

  const handleReplay = () => {
    socket.emit('replay_game')
  }

  const handleClearInvite = () => {
    // Rimuovi il parametro room dall'URL
    window.history.pushState({}, '', window.location.pathname)
    // Resetta il codice stanza
    setRoomCode('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
      {isReconnecting ? (
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-8 text-center max-w-md"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="text-6xl mb-4"
            >
              🔄
            </motion.div>
            <h2 className="text-2xl font-bold text-purple-600 mb-2">Riconnessione...</h2>
            <p className="text-gray-600">Recupero la tua partita in corso</p>
          </motion.div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
        {currentPage === 'home' && (
          <Home 
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            initialRoomCode={roomCode}
            onClearInvite={handleClearInvite}
          />
        )}
        
        {currentPage === 'lobby' && (
          <Lobby
            socket={socket}
            roomCode={roomCode}
            playerName={playerName}
            isHost={isHost}
            room={room}
            onLeave={handleLeaveRoom}
          />
        )}
        
        {currentPage === 'game' && (
          <Game
            socket={socket}
            room={room}
            playerName={playerName}
            initialTurnData={currentTurnData}
          />
        )}
        
        {currentPage === 'results' && (
          <Results
            socket={socket}
            room={room}
            stories={stories}
            isHost={isHost}
            playerName={playerName}
            onBackToLobby={handleLeaveRoom}
            onReplay={handleReplay}
          />
        )}
      </motion.div>
      )}
    </div>
  )
}

export default App
