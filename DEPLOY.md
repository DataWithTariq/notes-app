# Guide de Déploiement - Notes App

## Option 1: Déploiement via GitHub + Vercel (Recommandé)

### 1. Créer un repo GitHub

```bash
# Sur github.com, créez un nouveau repository "notes-app"
# Puis depuis votre terminal:

git remote add origin https://github.com/VOTRE_USERNAME/notes-app.git
git branch -M main
git push -u origin main
```

### 2. Déployer sur Vercel

1. Allez sur [vercel.com](https://vercel.com)
2. Connectez-vous avec GitHub
3. Cliquez sur "Add New Project"
4. Sélectionnez votre repo "notes-app"
5. Vercel détectera automatiquement Next.js
6. Cliquez sur "Deploy"

✅ Votre app sera en ligne en ~2 minutes!

## Option 2: Déploiement via Vercel CLI

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Pour un déploiement en production
vercel --prod
```

## Vérification Post-Déploiement

Une fois déployé, testez:

- ✅ Créer une note
- ✅ Modifier une note (vérifier autosave)
- ✅ Rechercher des notes
- ✅ Supprimer une note
- ✅ Rafraîchir la page (persistence localStorage)
- ✅ Responsive mobile (sidebar collapse)
- ✅ Raccourcis clavier (Ctrl+N, Ctrl+K)

## Fonctionnalités MVP

✅ **Implémentées**:
- Créer, modifier, supprimer une note
- Liste des notes triées par date (récente en haut)
- Recherche temps réel (titre, contenu, tags)
- Autosave debounced (500ms)
- Tags (comma-separated)
- UI responsive (desktop, tablet, mobile)
- Persistence localStorage
- États vides
- Indicateur autosave
- Raccourcis clavier (Ctrl+N, Ctrl+K)

## Prochaines Étapes (V2)

📋 **À implémenter**:
- Auth (email ou OAuth) et notes privées par utilisateur
- Sync multi-appareils (migration vers base de données)
- Export (Markdown / PDF)
- Mode hors ligne (PWA)
- Historique de versions

## Stack Technique

- **Framework**: Next.js 16.1.1 (App Router)
- **Langage**: TypeScript 5
- **UI**: Tailwind CSS 4 + shadcn/ui
- **Storage**: localStorage (MVP), PostgreSQL/Supabase (V2)
- **Déploiement**: Vercel
- **Icons**: Lucide React
- **Dates**: date-fns

## Performance

- Build production: ✅ Aucune erreur
- ESLint: ✅ Aucune erreur
- TypeScript: ✅ Strict mode
- Lighthouse (attendu): > 90

## Support

Pour toute question ou amélioration, créez une issue sur GitHub.
