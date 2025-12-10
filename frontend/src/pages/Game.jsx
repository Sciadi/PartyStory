import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Game({ socket, room, playerName, initialTurnData }) {
  const [currentTurn, setCurrentTurn] = useState(initialTurnData?.currentTurn || 0)
  const [prompt, setPrompt] = useState(initialTurnData?.prompt || '')
  const [answer, setAnswer] = useState('')
  const [answered, setAnswered] = useState(0)
  const [total, setTotal] = useState(room?.players?.length || 0)
  const [totalTurns, setTotalTurns] = useState(initialTurnData?.totalTurns || 0)
  const [hasAnswered, setHasAnswered] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)

  // Debug: log prompt quando cambia
  useEffect(() => {
    console.log('🔍 Prompt corrente:', prompt)
  }, [prompt])

  // Inizializza con initialTurnData se presente
  useEffect(() => {
    if (initialTurnData) {
      console.log('📥 Inizializzazione con initialTurnData:', initialTurnData)
      setCurrentTurn(initialTurnData.currentTurn)
      setPrompt(initialTurnData.prompt)
      setTotalTurns(initialTurnData.totalTurns)
      setTotal(room?.players?.length || 0)
    }
  }, [initialTurnData, room])

  useEffect(() => {
    if (!socket) return

    console.log('🔌 Game: Registrazione listener socket')

    socket.on('game_started', (data) => {
      console.log('🎮 Game component: game_started ricevuto:', data)
      console.log('📝 Prompt ricevuto:', data.prompt, 'Tipo:', typeof data.prompt)
      console.log('🔢 totalTurns ricevuto:', data.totalTurns)
      setCurrentTurn(data.currentTurn)
      setPrompt(data.prompt)
      setTotalTurns(data.totalTurns)
      setAnswer('')
      setHasAnswered(false)
      setAnswered(0)
      setTotal(room?.players?.length || 0)
      setTimeLeft(60)
    })

    socket.on('next_turn', (data) => {
      console.log('➡️ next_turn ricevuto:', data)
      setCurrentTurn(data.currentTurn)
      setPrompt(data.prompt)
      setTotalTurns(data.totalTurns)
      setAnswer('')
      setHasAnswered(false)
      setAnswered(0)
      setTimeLeft(60)
    })

    socket.on('answer_received', ({ answered, total }) => {
      setAnswered(answered)
      setTotal(total)
    })

    socket.on('turn_completed', () => {
      // Mostra un messaggio di completamento
    })

    return () => {
      socket.off('game_started')
      socket.off('next_turn')
      socket.off('answer_received')
      socket.off('turn_completed')
    }
  }, [socket, room])

  // Timer del turno
  useEffect(() => {
    if (hasAnswered) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Tempo scaduto, invia risposta vuota
          if (!hasAnswered) {
            handleSubmit()
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [hasAnswered])

  const handleSubmit = () => {
    if (hasAnswered) return

    socket.emit('send_answer', { 
      answer: answer.trim() || '...' 
    })
    setHasAnswered(true)
  }

  const progress = total > 0 ? (answered / total) * 100 : 0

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
          <div className="text-sm text-gray-500">
            Turno {currentTurn + 1} di {totalTurns || '...'}
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <motion.div
            key={currentTurn}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-bold text-lg mb-4"
          >
            Turno {currentTurn + 1} / {totalTurns}
          </motion.div>

          {/* Timer */}
          <motion.div
            animate={{ 
              scale: timeLeft <= 10 ? [1, 1.1, 1] : 1,
              color: timeLeft <= 10 ? '#ef4444' : '#6b7280'
            }}
            transition={{ repeat: timeLeft <= 10 ? Infinity : 0, duration: 1 }}
            className="text-4xl font-bold mb-2"
          >
            ⏱️ {timeLeft}s
          </motion.div>
        </div>

        {/* Prompt */}
        <AnimatePresence mode="wait">
          <motion.div
            key={prompt}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="mb-6"
          >
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
              {prompt || 'Caricamento domanda...'}
            </h2>
          </motion.div>
        </AnimatePresence>

        {/* Input risposta */}
        {!hasAnswered ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-6"
          >
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Scrivi qui la tua risposta..."
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors resize-none text-gray-900 placeholder-gray-400 bg-white"
              rows={4}
              maxLength={100}
              autoFocus
            />
            <div className="text-right text-sm text-gray-500 mt-1">
              {answer.length}/100
            </div>

            <button
              onClick={handleSubmit}
              disabled={!answer.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all mt-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              Invia Risposta
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-8"
          >
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-2xl font-bold text-green-600 mb-2">
              Risposta Inviata!
            </h3>
            <p className="text-gray-600">
              In attesa degli altri giocatori...
            </p>
          </motion.div>
        )}

        {/* Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Hanno risposto:</span>
            <span className="font-bold">{answered}/{total}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-r from-green-400 to-emerald-500 h-full rounded-full"
            />
          </div>
        </div>
      </motion.div>
    </div>
  )
}
