# Tracke Paye GFX

Application interne de suivi (leads, assurances, placements, closes, codes de vente) pour Groupe Financier Excellence.

Le frontend est un React/Vite. Il est servi séparément d'un petit backend Node/Express avec une base SQLite locale (`server/data.db`, via le module natif `node:sqlite` — aucune installation supplémentaire requise).

## Développement local

1. Installer les dépendances : `npm install`
2. Lancer le frontend et le backend ensemble : `npm run dev`
   - Frontend (Vite) : http://localhost:5173
   - API locale (Express) : http://localhost:3001 (proxyée automatiquement par Vite sous `/api`)
3. Créer un compte via la page d'inscription. Le code de vérification à 6 chiffres et les liens de réinitialisation de mot de passe sont affichés dans la console du serveur (`server`), puisqu'aucun service d'envoi de courriel n'est configuré.
4. Construire pour la production : `npm run build`, puis `node server/index.js` sert à la fois l'API et les fichiers statiques.

## Notes

- La connexion "Continuer avec Google" n'est pas disponible dans cette version locale (aucun fournisseur OAuth configuré) — utilisez courriel/mot de passe.
- Les données sont stockées dans `server/data.db`, ignoré par git.
