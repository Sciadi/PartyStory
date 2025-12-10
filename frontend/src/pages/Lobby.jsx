import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

export default function Lobby({ socket, roomCode, playerName, isHost, room, onLeave }) {
  const [numTurns, setNumTurns] = useState(5)
  // Array completo di tutte le 8 possibili domande (sempre preservato)
  const [allPrompts, setAllPrompts] = useState([
    'Chi?',
    'Cosa fa?', 
    'Quando?',
    'Dove?',
    'Perché?',
    '',
    '',
    ''
  ])
  const [copied, setCopied] = useState(false)

  const handleKickPlayer = (playerId) => {
    if (confirm('Sei sicuro di voler rimuovere questo giocatore?')) {
      socket.emit('kick_player', { playerId })
    }
  }

  // Carica la configurazione dalla room quando disponibile (dopo replay)
  useEffect(() => {
    if (room?.config) {
      console.log('📥 Caricamento config dalla room:', room.config)
      setNumTurns(room.config.numTurns)
      // Espandi i prompts a 8 posizioni
      const expandedPrompts = [...room.config.prompts]
      while (expandedPrompts.length < 8) {
        expandedPrompts.push('')
      }
      setAllPrompts(expandedPrompts)
    }
  }, [room?.config])

  const inviteLink = `${window.location.origin}?room=${roomCode}`

  const copyInviteLink = async () => {
    try {
      // Prova prima con Clipboard API moderna
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(inviteLink)
      } else {
        // Fallback per browser mobile che non supportano Clipboard API
        const textArea = document.createElement('textarea')
        textArea.value = inviteLink
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        document.execCommand('copy')
        textArea.remove()
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Errore copia link:', err)
      // Fallback: seleziona il testo nell'input
      const input = document.querySelector('input[readonly]')
      if (input) {
        input.select()
        document.execCommand('copy')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }
  }

  const handleStartGame = () => {
    console.log('🚀 Lobby: handleStartGame chiamato')
    console.log('🚀 Lobby: players.length =', room?.players.length)
    console.log('🚀 Lobby: canStart =', canStart)
    if (room?.players.length >= 2) {
      // Invia solo le domande visibili (fino a numTurns)
      const visiblePrompts = allPrompts.slice(0, numTurns)
      console.log('🚀 Lobby: Invio configure_game:', { numTurns, prompts: visiblePrompts })
      socket.emit('configure_game', { numTurns, prompts: visiblePrompts })
      console.log('🚀 Lobby: Invio start_game')
      socket.emit('start_game')
    } else {
      console.log('❌ Lobby: Non posso iniziare, players insufficienti')
    }
  }

  const handlePromptChange = (index, value) => {
    const newPrompts = [...allPrompts]
    newPrompts[index] = value
    setAllPrompts(newPrompts)
  }

  // Valida solo le domande visibili
  const visiblePrompts = allPrompts.slice(0, numTurns)
  const allPromptsValid = visiblePrompts.every(p => p.trim() !== '')
  const canStart = room?.players.length >= 2 && allPromptsValid

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full"
      >
        {/* Header con nome giocatore */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b-2 border-purple-100">
          <div className="flex items-center gap-2">
            <span className="text-2xl">👤</span>
            <span className="font-semibold text-gray-700">{playerName}</span>
          </div>
          {isHost && (
            <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs px-3 py-1 rounded-full font-bold">
              HOST
            </span>
          )}
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-4xl font-bold text-purple-600 mb-4">
            Sala d'Attesa
          </h2>
          
          {/* Link di invito */}
          <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-3 sm:p-4 mb-3">
            <p className="text-xs sm:text-sm text-purple-600 font-medium mb-2">🔗 Invita i tuoi amici</p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={inviteLink}
                readOnly
                className="flex-1 bg-white rounded-lg px-2 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm text-gray-700 font-mono border-2 border-purple-200 overflow-x-auto"
                onClick={(e) => e.target.select()}
              />
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={copyInviteLink}
                className="bg-purple-600 text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copiato!
                  </>
                ) : (
                  'Copia Link'
                )}
              </motion.button>
            </div>
          </div>

          {/* Codice stanza come fallback */}
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 font-medium mb-1">Oppure usa il codice</p>
            <p className="text-xl font-mono font-bold text-gray-700 tracking-wider">{roomCode}</p>
          </div>
        </div>

        {/* Giocatori */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-3">
            👥 Giocatori ({room?.players.length || 0}/8)
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {room?.players.map((player) => (
              <motion.div
                key={player.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className={`p-3 rounded-xl flex items-center justify-between ${
                  player.isHost 
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <span className="font-semibold">
                  {player.name}
                  {player.isHost && ' 👑'}
                </span>
                {isHost && !player.isHost && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleKickPlayer(player.id)}
                    className="text-red-500 hover:text-red-700 text-lg"
                    title="Rimuovi giocatore"
                  >
                    ❌
                  </motion.button>
                )}
              </motion.div>
            ))}
          </div>
          {!canStart && (
            <p className="text-orange-500 text-sm mt-3 text-center">
              ⚠️ Servono almeno 2 giocatori per iniziare
            </p>
          )}
        </div>

        {/* Configurazione (solo per host) */}
        {isHost && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-6 p-4 bg-purple-50 rounded-xl"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              ⚙️ Configurazione Partita
            </h3>
            
            {/* Numero Turni */}
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">
                Numero di turni: {numTurns}
              </label>
              <input
                type="range"
                min="4"
                max="8"
                value={numTurns}
                onChange={(e) => setNumTurns(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Prompt personalizzati */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Domande:
              </label>
              <div className="space-y-2">
                {allPrompts.slice(0, numTurns).map((prompt, index) => {
                  // Placeholder dinamico: prime 5 domande hanno placeholder specifico, dalla 6a "Aggiungi domanda"
                  const placeholders = ['Chi?', 'Cosa fa?', 'Quando?', 'Dove?', 'Perché?']
                  const placeholder = index < 5 ? placeholders[index] : 'Aggiungi domanda'
                  
                  return (
                    <input
                      key={index}
                      type="text"
                      value={prompt}
                      onChange={(e) => handlePromptChange(index, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border-2 border-gray-200 focus:border-purple-500 focus:outline-none text-gray-900 placeholder-gray-400 bg-white"
                      placeholder={placeholder}
                    />
                  )
                })}
              </div>
              {!allPromptsValid && (
                <p className="text-red-500 text-sm mt-2">
                  ⚠️ Tutte le domande devono essere compilate
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* Bottoni */}
        <div className="space-y-3">
          {isHost && (
            <button
              onClick={handleStartGame}
              disabled={!canStart}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              🚀 Inizia la Partita
            </button>
          )}
          
          <button
            onClick={onLeave}
            className="w-full bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
          >
            ← Esci dalla Stanza
          </button>
        </div>
      </motion.div>
    </div>
  )
}
