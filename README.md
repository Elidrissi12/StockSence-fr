# StockSense Frontend (Next.js)

Frontend industriel de gestion de stock connecte a une API .NET.

## Stack

- Next.js App Router avec TypeScript
- Tailwind CSS
- TanStack Query
- Axios (client HTTP centralise)
- React Hook Form + Zod
- Recharts
- Sonner (toasts)

## Installation

```bash
npm install
```

## Configuration

1. Copier `.env.example` vers `.env.local`
2. Verifier la variable:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5081
```

## Lancement

```bash
npm run dev
```

Application: [http://localhost:3000](http://localhost:3000)

## Modules disponibles

- `/login`: connexion JWT + role
- `/dashboard`: KPI + graphiques
- `/categories`: CRUD
- `/products`: CRUD + recherche
- `/stock`: mouvements + historique
- `/alerts`: stock faible
- `/reports`: export PDF/Excel + email
- `/files`: upload/download/delete
