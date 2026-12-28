# Lucky Jet Console

Console web de signaux Lucky Jet, construite avec TanStack Start, React 19, Tailwind CSS et Framer Motion. Le signal et le thème sont conservés localement dans le navigateur. Après la fin du décompte d’un signal, la proposition suivante est générée automatiquement après 1 min 30 s. L’accès est protégé par un mot de passe vérifié par une route serveur, sans base de données; le cookie de session est signé et inaccessible au JavaScript du navigateur.

## Prérequis

- Node.js 22.22 ou supérieur
- npm

## Développement

```bash
npm ci
npm run dev
```

Pour tester la connexion en local, définir `AUTH_PASSWORD` (7 caractères minimum; plus long est recommandé) et `AUTH_SESSION_SECRET` (32 octets aléatoires minimum) dans un fichier `.env` non versionné. Un modèle est fourni dans `.env.example`.

## Vérification de production

```bash
npm run build
npm run start
```

L’application est servie sur la route `/`.

## Déploiement sur Vercel

Le plugin Nitro configure la sortie serveur pour Vercel. Aucun `vercel.json` ni dossier de sortie personnalisé n’est nécessaire.

1. Importer `Mita3601/lucky-jet-console` depuis [Vercel](https://vercel.com/new).
2. Choisir la branche `main` et vérifier que le preset détecté est **Nitro**.
3. Laisser la commande de build sur `npm run build` et le répertoire de sortie par défaut.
4. Vérifier que la version Node.js du projet est **22.22 ou supérieure**, puis déployer.

Les déploiements suivants sont déclenchés par les nouveaux commits sur GitHub.

### Configuration de la connexion sur Vercel

Dans **Settings → Environment Variables**, définir les variables suivantes pour les environnements Production et Preview, puis redéployer :

- `AUTH_PASSWORD` : un mot de passe unique d’au moins 7 caractères (un mot de passe plus long reste recommandé).
- `AUTH_SESSION_SECRET` : une valeur aléatoire d’au moins 32 octets, par exemple générée avec `openssl rand -base64 48`.

Ne jamais inscrire le vrai mot de passe ou la clé de session dans le dépôt, dans `.env.example` ou dans le code client. La session expire après 12 heures. Une limitation des tentatives est appliquée par instance serveur; pour un déploiement public à grande échelle, la compléter par une règle de limitation de débit au niveau Vercel.
