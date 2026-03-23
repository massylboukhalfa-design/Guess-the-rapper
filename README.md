# 🎤 Guess the Rapper

Jeu de devinettes sur les rappeurs, en duel sur le même écran.

## Installation

```bash
npm install
```

## Configuration

Crée un fichier `.env.local` à la racine avec tes clés Supabase :

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

## Lancer en local

```bash
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000)

## Base de données

Exécute le fichier `schema.sql` dans Supabase → SQL Editor pour créer la table et insérer les rappeurs de départ.

## Déploiement

1. Pousse le code sur GitHub
2. Connecte le dépôt à [Vercel](https://vercel.com)
3. Ajoute les variables d'environnement dans Vercel → Settings → Environment Variables
4. Deploy !
