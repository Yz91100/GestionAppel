# Image de base Node.js
FROM node:18-alpine

# Dossier de travail
WORKDIR /app

# Copier les fichiers package.json
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le reste du code source
COPY . .

# Variables d'environnement Vite (doivent être préfixées par VITE_)
ENV VITE_API_URL=http://localhost:3000/api

# Port exposé (Vite)
EXPOSE 5173

# Commande de démarrage (mode dev)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]