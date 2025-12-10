FROM node:18-alpine

# Lavoriamo in /app
WORKDIR /app

# Copia solo i package.json dalla cartella backend (build context può essere la root del repo)
COPY backend/package*.json ./

# Installa dipendenze in modalità production
RUN npm ci --only=production

# Copia solo il contenuto della cartella backend nella root dell'immagine
COPY backend/ .

# Espone la porta 3000
EXPOSE 3000

# Avvia direttamente il server
CMD ["node", "server.js"]
