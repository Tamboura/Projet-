# ContentFlow AI

Assistant francophone de création de contenu pour les créateurs, entrepreneurs et petites entreprises.

## Fonctionnalités
- Génération de publications pour les réseaux sociaux
- Génération de scripts vidéo courts
- Génération de publicités
- Modes guidé et libre
- Interface adaptée aux téléphones

## Déploiement sur Vercel
1. Importe ce dépôt GitHub dans Vercel.
2. Conserve `Root Directory` à `./` et `Application Preset` à `Other`.
3. Déploie le projet.
4. Dans Vercel, ouvre **Settings > Environment Variables**.
5. Ajoute `OPENAI_API_KEY` avec ta clé API OpenAI.
6. Facultatif : ajoute `OPENAI_MODEL` avec `gpt-4o-mini`.
7. Redéploie le projet pour appliquer les variables.

## Important
- La clé API doit être enregistrée uniquement dans les variables d'environnement Vercel.
- Ne mets jamais une vraie clé API dans GitHub ou dans le code du navigateur.
- Cette version est un MVP : elle ne comprend pas encore les comptes utilisateurs, les paiements ni les abonnements.
