import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'

// Usa l'host corrente per permettere connessioni da mobile
// In sviluppo: usa l'IP della macchina invece di localhost
// In produzione: usa la variabile d'ambiente VITE_API_URL o il backend su Render
const SOCKET_URL = import.meta.env.DEV 
  ? `http://${window.location.hostname}:3001`
  : (import.meta.env.VITE_API_URL || 'https://partystory-backend.onrender.com')

export function useSocket() {
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    console.log('🔌 Connessione a Socket.io:', SOCKET_URL)
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    })

    socketInstance.on('connect', () => {
      console.log('✅ Connesso al server Socket.io', socketInstance.id)
    })

    socketInstance.on('disconnect', (reason) => {
      console.log('❌ Disconnesso dal server:', reason)
    })

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Errore di connessione:', error.message)
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.close()
    }
  }, [])

  return socket
}
