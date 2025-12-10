import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { speak, stopSpeaking } from '../hooks/useSpeech'

export default function Results({ socket, room, stories: initialStories = [], isHost, playerName, onBackToLobby, onReplay }) {
  const [stories, setStories] = useState(initialStories)
  const [currentStory, setCurrentStory] = useState(0)
  const [currentPart, setCurrentPart] = useState(0)
  const [revealedParts, setRevealedParts] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    // Aggiorna le storie quando cambiano le prop
    if (initialStories && initialStories.length > 0) {
      console.log('📚 Storie ricevute come prop:', initialStories)
      setStories(initialStories)
    }
  }, [initialStories])

  useEffect(() => {
    if (!socket) return

    socket.on('game_finished', ({ stories }) => {
      console.log('📚 Storie ricevute da socket:', stories)
      setStories(stories)
    })

    return () => {
      socket.off('game_finished')
      stopSpeaking()
    }
  }, [socket])

  useEffect(() => {
    // Carica le storie dal room se disponibili e non ci sono altre storie
    if (room?.stories && stories.length === 0) {
      console.log('📚 Storie caricate da room:', room.stories)
      setStories(room.stories)
    }
  }, [room])

  const handlePlayStory = () => {
    if (!stories[currentStory]) return

    setIsPlaying(true)
    setCurrentPart(0)
    setRevealedParts([])
    playStoryPart(0)
  }

  const playStoryPart = (partIndex) => {
    const story = stories[currentStory]
    if (!story || partIndex >= story.parts.length) {
      setIsPlaying(false)
      // Rivela tutte le parti alla fine
      setRevealedParts(story.parts.map((_, i) => i))
      return
    }

    const part = story.parts[partIndex]
    const text = part.answer // Legge solo la risposta

    setCurrentPart(partIndex)
    // Rivela la parte corrente
    setRevealedParts(prev => [...prev, partIndex])

    speak(text, {
      onEnd: () => {
        setTimeout(() => {
          playStoryPart(partIndex + 1)
        }, 500)
      }
    })
  }

  const handleStop = () => {
    stopSpeaking()
    setIsPlaying(false)
    // Mantieni le parti rivelate visibili
  }

  const handleNextStory = () => {
    stopSpeaking()
    setIsPlaying(false)
    setCurrentPart(0)
    setRevealedParts([])
    setCurrentStory((prev) => (prev + 1) % stories.length)
  }

  const handlePrevStory = () => {
    stopSpeaking()
    setIsPlaying(false)
    setCurrentPart(0)
    setRevealedParts([])
    setCurrentStory((prev) => (prev - 1 + stories.length) % stories.length)
  }

  if (stories.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-2xl">Caricamento storie...</div>
      </div>
    )
  }

  const story = stories[currentStory]

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-3xl w-full"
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
          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-2"
          >
            🎭 Le Storie
          </motion.h1>
          <p className="text-gray-600">
            Storia {currentStory + 1} di {stories.length}
          </p>
        </div>

        {/* Storia */}
        <div className="mb-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 min-h-[300px]">
          <AnimatePresence>
            {story.parts.map((part, index) => {
              const isRevealed = revealedParts.includes(index)
              const isCurrent = isPlaying && currentPart === index
              
              // Mostra solo le parti rivelate
              if (!isRevealed) return null
              
              return (
                <motion.div
                  key={index}
                  initial={{ scale: 0.8, opacity: 0, y: 20 }}
                  animate={{ 
                    scale: isCurrent ? 1.05 : 1,
                    opacity: 1,
                    y: 0
                  }}
                  transition={{ duration: 0.5 }}
                  className={`mb-4 p-4 rounded-xl ${
                    isCurrent
                      ? 'bg-yellow-100 border-2 border-yellow-400' 
                      : 'bg-white'
                  }`}
                >
                  <div className="font-bold text-purple-600 mb-1">
                    {part.prompt}
                  </div>
                  <div className="text-gray-800 text-lg">
                    {part.answer}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    — {part.author}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
          
          {/* Placeholder quando nessuna parte è rivelata */}
          {revealedParts.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-400 text-lg">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center"
              >
                <div className="text-4xl mb-2">🎭</div>
                <div>{isPlaying ? 'Ascolta la storia...' : 'Premi "Ascolta la Storia" per iniziare'}</div>
              </motion.div>
            </div>
          )}
        </div>

        {/* Controlli */}
        <div className="space-y-3">
          {/* Play/Stop */}
          <div className="flex gap-3">
            {!isPlaying ? (
              <button
                onClick={handlePlayStory}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all"
              >
                🔊 Ascolta la Storia
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="flex-1 bg-red-500 text-white font-bold py-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all"
              >
                ⏹️ Stop
              </button>
            )}
          </div>

          {/* Navigazione */}
          <div className="flex gap-3">
            <button
              onClick={handlePrevStory}
              className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
            >
              ← Precedente
            </button>
            <button
              onClick={handleNextStory}
              className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Successiva →
            </button>
          </div>

          {/* Bottoni azione */}
          <div className="flex gap-3">
            {isHost && (
              <button
                onClick={onReplay}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all"
              >
                🔄 Gioca Ancora
              </button>
            )}
            <button
              onClick={onBackToLobby}
              className={`${isHost ? 'flex-1' : 'w-full'} bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition-colors`}
            >
              🏠 Torna alla Home
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
