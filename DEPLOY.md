# 🚀 Deploy PartyStory su Vercel + Render

## 📋 Prerequisiti

1. Account GitHub (per repository)
2. Account Vercel (https://vercel.com - login con GitHub)
3. Account Render (https://render.com - login con GitHub)

---

## 📦 Passo 1: Crea Repository GitHub

```bash
cd /Users/sciadi/sviluppo/PartyStory

# Inizializza git (se non già fatto)
git init

# Aggiungi tutti i file
git add .

# Commit iniziale
git commit -m "Initial commit - PartyStory v1.0"

# Crea repository su GitHub (vai su github.com/new)
# Poi collega il repository locale:
git remote add origin https://github.com/TUO_USERNAME/partystory.git
git branch -M main
git push -u origin main
```

---

## 🎨 Passo 2: Deploy Frontend su Vercel

1. Vai su https://vercel.com
2. Click "Add New Project"
3. Importa il tuo repository GitHub `partystory`
4. Configurazione:
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   ```
5. Variabili d'ambiente:

   ```
   VITE_API_URL = https://partystory-backend.onrender.com
   ```

   (Aggiorna questo URL dopo aver deployato il backend al passo 3)

6. Click "Deploy"
7. Dopo il deploy, copia l'URL (es: `https://partystory.vercel.app`)

---

## 🖥️ Passo 3: Deploy Backend su Render

### Opzione A: Deploy Automatico (Consigliato)

1. Vai su https://render.com
2. Click "New" → "Web Service"
3. Connetti il repository GitHub `partystory`
4. Configurazione:
   ```
   Name: partystory-backend
   Region: Frankfurt (o quello più vicino)
   Branch: main
   Root Directory: backend
   Environment: Node
   Build Command: npm install
   Start Command: node server.js
   Instance Type: Free
   ```
5. Variabili d'ambiente:
   ```
   NODE_ENV = production
   PORT = 3000
   ```
6. Click "Create Web Service"
7. Copia l'URL del backend (es: `https://partystory-backend.onrender.com`)

### Opzione B: Deploy da Dashboard

1. Su Render, vai in "Blueprint"
2. Connetti il repository
3. Render leggerà automaticamente `backend/render.yaml`

---

## 🔄 Passo 4: Aggiorna CORS nel Backend

Torna su Render, vai in "Environment" e aggiorna la variabile:

```
FRONTEND_URL = https://partystory.vercel.app
```

Poi nel tuo codice backend (già fatto nel file `server.js`), assicurati che CORS accetti il dominio Vercel.

---

## 🔄 Passo 5: Aggiorna URL Backend nel Frontend

Su Vercel:

1. Vai in "Settings" → "Environment Variables"
2. Aggiorna `VITE_API_URL` con l'URL reale di Render
3. Redeploy il frontend (Vercel → "Deployments" → "Redeploy")

---

## ✅ Passo 6: Test

1. Apri `https://partystory.vercel.app`
2. Crea una stanza
3. Apri in incognito e unisciti
4. Gioca una partita completa

---

## 🔧 Deploy Successivi (Automatici)

Ogni volta che fai push su `main`:

```bash
git add .
git commit -m "Fix: descrizione modifica"
git push origin main
```

→ Vercel e Render faranno deploy automaticamente in 1-2 minuti! 🎉

---

## 📊 Monitoraggio

- **Frontend Vercel**: https://vercel.com/dashboard
- **Backend Render**: https://dashboard.render.com
- **Logs Backend**: Render → Service → Logs

---

## ⚠️ Note Importanti

1. **Backend Render Free Tier**: Si addormenta dopo 15 minuti di inattività

   - Primo accesso: ~30-60 secondi di attesa
   - Soluzione: Usa un servizio come UptimeRobot per ping ogni 10 minuti (opzionale)

2. **HTTPS**: Vercel e Render forniscono SSL automatico

3. **Custom Domain** (opzionale):
   - Vercel: Settings → Domains
   - Render: Settings → Custom Domain

---

## 🎮 URL Finali

- **Frontend**: https://partystory.vercel.app
- **Backend**: https://partystory-backend.onrender.com

Buon divertimento! 🎉
