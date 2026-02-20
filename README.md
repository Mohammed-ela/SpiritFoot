# ⚽ SpiritFoot

> Scores en direct, résultats et classements des championnats européens de football.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss)
![Netlify](https://img.shields.io/badge/Netlify-deployed-00C7B7?logo=netlify)

---

## 🎯 Fonctionnalités

- **En direct** — Matchs en cours avec minute, score et événements (polling 15s)
- **Programme** — Fixtures du jour groupées par ligue
- **Résultats** — Résultats par date avec sélecteur
- **Classement** — Table de classement par ligue
- **Détail match** — Score, timeline (buts/cartons/remplacements), compositions et statistiques
- **Page équipe** — Info équipe, résultats récents et prochains matchs
- **Recherche** — Recherche d'équipe avec autocomplétion
- **Dark mode** — Thème sombre par défaut avec bascule
- **Responsive** — Mobile first, adapté à tous les écrans
- **SEO** — Métadonnées dynamiques, sitemap, robots.txt

---

## 🏗 Stack technique

| Couche | Technologie |
|---|---|
| Framework | Next.js 14 App Router + TypeScript |
| Style | Tailwind CSS 3 |
| État serveur | TanStack Query v5 (React Query) |
| Validation | Zod |
| Icons | lucide-react |
| Dates | date-fns + date-fns-tz |
| Déploiement | Netlify + @netlify/plugin-nextjs |
| Données | [API-Football](https://www.api-football.com/) |

---

## 🚀 Démarrage rapide

### 1. Cloner et installer les dépendances

```bash
git clone https://github.com/votre-user/spiritfoot.git
cd spiritfoot
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env.local
```

Éditez `.env.local` :

```env
FOOTBALL_API_KEY=votre_cle_api_ici
FOOTBALL_API_BASE_URL=https://v3.football.api-sports.io
DEFAULT_SEASON=2024
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Obtenir une clé API** : Inscrivez-vous sur [api-sports.io](https://dashboard.api-football.com/) — plan gratuit disponible (100 req/jour).

### 3. Lancer en développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

---

## 🌐 Déploiement sur Netlify

### Via CLI Netlify

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

### Via interface Netlify

1. Connectez votre repo GitHub à [app.netlify.com](https://app.netlify.com)
2. Configuration automatique détectée depuis `netlify.toml`
3. **Ajoutez vos variables d'environnement** dans Netlify :
   - `Site Settings → Environment Variables`
   - Ajoutez les variables suivantes :

| Variable | Valeur | Requis |
|---|---|---|
| `FOOTBALL_API_KEY` | Votre clé API-Football | ✅ |
| `FOOTBALL_API_BASE_URL` | `https://v3.football.api-sports.io` | ✅ |
| `DEFAULT_SEASON` | `2024` | ✅ |
| `NEXT_PUBLIC_SITE_URL` | `https://votre-site.netlify.app` | ✅ |
| `CACHE_TTL_LIVE` | `20` | ⬜ |
| `CACHE_TTL_TODAY` | `120` | ⬜ |
| `CACHE_TTL_STANDINGS` | `1800` | ⬜ |

4. Cliquez sur **Deploy site**

> ⚠️ La clé `FOOTBALL_API_KEY` n'est **jamais** exposée côté client. Toutes les requêtes API passent par les Route Handlers Next.js (serverless functions Netlify).

---

## 📁 Structure du projet

```
spiritfoot/
├── app/
│   ├── api/                    # Route Handlers (proxy API — côté serveur)
│   │   ├── fixtures/route.ts   # GET /api/fixtures?date=&live=&league=
│   │   ├── standings/route.ts  # GET /api/standings?league=&season=
│   │   ├── match/route.ts      # GET /api/match?id=
│   │   ├── team/route.ts       # GET /api/team?id=
│   │   ├── leagues/route.ts    # GET /api/leagues
│   │   └── search/route.ts     # GET /api/search?team=
│   ├── live/page.tsx           # /live — Matchs en direct
│   ├── today/page.tsx          # /today — Programme du jour
│   ├── results/page.tsx        # /results — Résultats
│   ├── league/[slug]/          # /league/premier-league — Ligue
│   ├── match/[id]/             # /match/12345 — Détail match
│   ├── team/[id]/              # /team/33 — Équipe
│   ├── layout.tsx              # Layout racine
│   ├── page.tsx                # Home
│   ├── sitemap.ts              # Sitemap auto
│   └── robots.ts               # robots.txt
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # Navigation sticky
│   │   ├── Footer.tsx
│   │   └── Providers.tsx       # QueryClient + ThemeProvider
│   ├── match/
│   │   ├── MatchCard.tsx       # Carte de match
│   │   ├── LeagueSection.tsx   # Section ligue collapsible
│   │   ├── MatchTimeline.tsx   # Timeline événements
│   │   ├── MatchStats.tsx      # Statistiques comparatives
│   │   └── MatchLineups.tsx    # Compositions
│   ├── league/
│   │   └── StandingsTable.tsx  # Tableau de classement
│   ├── ui/
│   │   ├── Skeleton.tsx        # Loaders skeleton
│   │   ├── Badge.tsx           # Badges statuts
│   │   ├── ErrorCard.tsx       # Gestion erreurs
│   │   ├── EmptyState.tsx      # États vides
│   │   └── DatePicker.tsx      # Sélecteur de date
│   └── search/
│       └── SearchBar.tsx       # Barre de recherche
│
├── config/
│   └── leagues.ts              # Config ligues (IDs API-Football, logos, etc.)
│
├── hooks/
│   ├── useFixtures.ts          # useLiveFixtures, useTodayFixtures, useResults
│   ├── useStandings.ts
│   ├── useMatch.ts
│   ├── useTeam.ts
│   ├── useSearch.ts
│   └── useDebounce.ts
│
├── lib/
│   ├── types.ts                # Types TypeScript API-Football
│   ├── cache.ts                # Cache in-memory serveur
│   ├── utils.ts                # Utilitaires (cn, formatDate, groupFixtures...)
│   ├── api.ts                  # Client fetch côté navigateur
│   └── queryClient.ts          # QueryClient + staleTime
│
├── public/
│   └── robots.txt
│
├── netlify.toml                # Config Netlify
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── .env.example
└── README.md
```

---

## 🔌 Endpoints API internes

Tous les endpoints ci-dessous sont des Route Handlers Next.js (côté serveur), déployés comme Netlify Functions.

| Endpoint | Paramètres | Cache |
|---|---|---|
| `GET /api/fixtures` | `date`, `league`, `season`, `live`, `status`, `team` | 20s (live), 120s (today) |
| `GET /api/standings` | `league`, `season` | 30 min |
| `GET /api/match` | `id` | 20s (live), 1h (fini) |
| `GET /api/team` | `id` | 5 min |
| `GET /api/leagues` | — | 1h |
| `GET /api/search` | `team` | 10 min |

---

## 🏆 Ligues configurées

| Ligue | Pays | ID API |
|---|---|---|
| Premier League | Angleterre | 39 |
| La Liga | Espagne | 140 |
| Serie A | Italie | 135 |
| Bundesliga | Allemagne | 78 |
| Ligue 1 | France | 61 |
| Eredivisie | Pays-Bas | 88 |
| Primeira Liga | Portugal | 94 |
| Champions League | Europe | 2 |
| Europa League | Europe | 3 |
| Conference League | Europe | 848 |

---

## 🎨 Ce que vous pouvez personnaliser

### Court terme
- **Ligues** : Ajoutez/supprimez des ligues dans `config/leagues.ts`
- **Couleurs** : Modifiez `tailwind.config.ts` et `globals.css`
- **Logo** : Remplacez l'emoji ⚽ dans `Header.tsx` par votre logo SVG
- **Saison** : Changez `DEFAULT_SEASON` dans `.env.local`

### Moyen terme
- **Cache persistant** : Remplacez l'in-memory cache par Upstash Redis pour un meilleur caching cross-instance
- **Pages équipe** : Enrichir avec statistiques saison, buts, passes décisives
- **Notifications** : Ajouter des alertes Web Push pour les buts en direct
- **Analytics** : Intégrer Plausible ou Fathom Analytics
- **PWA** : Ajouter `next-pwa` pour une expérience offline

### Long terme
- **Multi-sport** : Adapter pour le basketball (NBA), le rugby, etc.
- **Favoris** : LocalStorage pour suivre ses équipes préférées
- **Comparaison** : Page de comparaison tête-à-tête entre équipes

---

## 📊 Limites API

Le plan gratuit d'API-Football autorise **100 requêtes/jour**. Pour la production :
- Le cache in-memory réduit les appels sur une instance chaude
- Les headers `Cache-Control` activent le cache CDN Netlify
- Envisagez le plan Basic (10 000 req/jour) pour un usage public

---

## 📝 Licence

MIT — Libre d'utilisation et de modification.
