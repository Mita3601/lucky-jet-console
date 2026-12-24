# Lucky Jet Console

Console web autonome de signaux Lucky Jet, construite avec TanStack Start, React 19, Tailwind CSS et Framer Motion. L’application ne nécessite ni backend ni base de données : le signal, le thème et l’accord d’utilisation sont conservés localement dans le navigateur. Elle ne demande ni numéro de téléphone ni mot de passe.

## Prérequis

- Node.js 22.22 ou supérieur
- npm

## Développement

```bash
npm ci
npm run dev
```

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
