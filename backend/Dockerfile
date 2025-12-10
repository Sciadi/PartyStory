FROM node:18-alpine

WORKDIR /app

# Copia package files
COPY package*.json ./

# Installa dipendenze
RUN npm ci --only=production

# Copia il codice sorgente
COPY . .

# Espone la porta 3000
EXPOSE 3000

# Comando di avvio
CMD ["node", "server.js"]
