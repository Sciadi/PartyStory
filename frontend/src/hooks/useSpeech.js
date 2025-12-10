/**
 * Legge un testo usando la sintesi vocale del browser
 */
export function speak(text, options = {}) {
  // Verifica se la sintesi vocale è disponibile
  if (!('speechSynthesis' in window)) {
    console.warn('Sintesi vocale non supportata in questo browser')
    return
  }

  // Cancella eventuali discorsi in corso
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  
  // Opzioni predefinite
  utterance.lang = options.lang || 'it-IT'
  utterance.rate = options.rate || 1
  utterance.pitch = options.pitch || 1
  utterance.volume = options.volume || 1

  // Callback opzionali
  if (options.onEnd) {
    utterance.onend = options.onEnd
  }
  
  if (options.onStart) {
    utterance.onstart = options.onStart
  }

  window.speechSynthesis.speak(utterance)
}

/**
 * Ferma la riproduzione vocale
 */
export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

/**
 * Mette in pausa la riproduzione
 */
export function pauseSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.pause()
  }
}

/**
 * Riprende la riproduzione
 */
export function resumeSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.resume()
  }
}
