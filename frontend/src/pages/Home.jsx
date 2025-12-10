import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function Home({ onCreateRoom, onJoinRoom, initialRoomCode = '', onClearInvite }) {
  const [showJoin, setShowJoin] = useState(!!initialRoomCode)
  const [name, setName] = useState('')
  const [roomCode, setRoomCode] = useState(initialRoomCode)
  const buttonRef = useRef(null)

  const handleInputFocus = () => {
    // Su mobile, scrolla per mostrare il pulsante quando si apre la tastiera
    if (window.innerWidth < 768) {
      setTimeout(() => {
        buttonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 300)
    }
  }

  // Sincronizza roomCode con initialRoomCode
  useEffect(() => {
    if (initialRoomCode) {
      setRoomCode(initialRoomCode)
      setShowJoin(true)
    }
  }, [initialRoomCode])

  const handleCreate = () => {
    if (name.trim()) {
      onCreateRoom(name.trim())
    }
  }

  const handleJoin = () => {
    if (name.trim() && roomCode.trim()) {
      onJoinRoom(roomCode.trim().toUpperCase(), name.trim())
    }
  }

  const handleBackToHome = () => {
    if (onClearInvite) {
      onClearInvite()
    }
    setRoomCode('')
    setShowJoin(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 md:p-12 max-w-md w-full">
      >
        {/* Logo e Titolo */}
        <motion.div
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-6 sm:mb-8"
        >
          <h1 
            className={`text-3xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-2 ${initialRoomCode ? 'cursor-pointer hover:scale-105 transition-transform' : ''}`}
            onClick={initialRoomCode ? handleBackToHome : undefined}
          >
            🎮 PartyStory
          </h1>
          <p className="text-gray-600 text-sm sm:text-lg">
            Crea storie assurde con gli amici
          </p>
        </motion.div>

        {/* Input Nome */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">
            Il tuo nome
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={handleInputFocus}
            placeholder="Inserisci il tuo nome"
            className="w-full px-4 py-3 sm:py-3.5 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors text-gray-900 placeholder-gray-400 bg-white text-base"
            maxLength={20}
          />
        </motion.div>

        {/* Bottoni Azione */}
        {initialRoomCode ? (
          /* Modalità invito: solo bottone join con codice stanza */
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-3 sm:space-y-4"
          >
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-4 text-center mb-4">
              <p className="text-sm text-purple-600 font-medium mb-1">Sei stato invitato alla stanza</p>
              <p className="text-2xl font-bold text-purple-700 tracking-wider">{roomCode}</p>
            </div>

            <button
              ref={buttonRef}
              onClick={handleJoin}
              disabled={!name.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3.5 sm:py-4 rounded-xl hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-base sm:text-lg"
            >
              Unisciti alla Stanza {roomCode}
            </button>
          </motion.div>
        ) : !showJoin ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-3 sm:space-y-4"
          >
            <button
              ref={buttonRef}
              onClick={handleCreate}
              disabled={!name.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3.5 sm:py-4 rounded-xl hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-base sm:text-lg"
            >
              Crea una Stanza
            </button>

            <button
              onClick={() => setShowJoin(true)}
              disabled={!name.trim()}
              className="w-full bg-white border-2 border-purple-600 text-purple-600 font-bold py-3.5 sm:py-4 rounded-xl hover:bg-purple-50 transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-base sm:text-lg"
            >
              Unisciti a una Stanza
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="space-y-3 sm:space-y-4"
          >
            <div>
              <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">
                Codice Stanza
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                onFocus={handleInputFocus}
                placeholder="ES: ABC123"
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors uppercase text-gray-900 placeholder-gray-400 bg-white text-base"
                maxLength={6}
              />
            </div>

            <button
              ref={buttonRef}
              onClick={handleJoin}
              disabled={!name.trim() || !roomCode.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3.5 sm:py-4 rounded-xl hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-base sm:text-lg"
            >
              Entra nella Stanza
            </button>

            <button
              onClick={() => setShowJoin(false)}
              className="w-full text-gray-600 font-semibold py-2 hover:text-gray-800 transition-colors text-base"
            >
              ← Indietro
            </button>
          </motion.div>
        )}

        {/* Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-gray-500"
        >
          <p>👥 Da 2 a 8 giocatori</p>
          <p>⏱️ Partite veloci e divertenti</p>
        </motion.div>
      </motion.div>
    </div>
  )
}
