# Roommate Finder

> Find compatible roommates with transparent, rule-based match scores.

Roommate Finder helps young people (students and working professionals) find people they can live with and rent a place together. Instead of endless group chats and guesswork, users build a lifestyle profile, see ranked matches with a percentage score and a clear breakdown of why they match, and connect with people they're compatible with.

## Features

- **Lifestyle profiles:** Gender, age group, city and area, budget range, move-in date, sleep type, social level, smoking and drinking habits, diet, cleanliness, pets, and work mode.
- **Transparent matching:** Hard filters remove incompatible users first. Remaining users are scored on weighted preferences, and each match shows what aligns and what doesn't.
- **Connection requests:** Send, accept, or decline requests. Messaging opens only after a request is accepted.
- **Inbox messaging:** Simple inbox-style chat between connected users.
- **Privacy controls:** Phone and email stay hidden until both users agree to share. Strangers see only the area, not the exact address. Users can block others, hide their profile, and report abuse.
- **Phone and email login:** One-time codes sent by SMS or email, with phone numbers normalized to international (E.164) format for any country.
- **Admin panel:** Moderate users, review reports, and manage verification.
- **Responsive UI:** Designed mobile-first, since most roommate searches happen on phones.

## Tech Stack

| Area          | Technology                                                                      |
| ------------- | ------------------------------------------------------------------------------- |
| Framework     | [Next.js](https://nextjs.org/) (App Router)                                     |
| Language      | [TypeScript](https://www.typescriptlang.org/)                                   |
| Styling       | [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)  |
| Database      | [PostgreSQL](https://www.postgresql.org/) with [Prisma](https://www.prisma.io/) |
| Validation    | [Zod](https://zod.dev/)                                                         |
| Phone parsing | [libphonenumber-js](https://github.com/catamphetamine/libphonenumber-js)        |
| Auth          | Auth.js (NextAuth) with OTP                                                     |
| Images        | ImageKit                                                                        |
| Hosting       | Vercel                                                                          |

## Architecture

The app uses a single Next.js codebase. Route Handlers and Server Actions serve as the backend, so there's no separate API server.

```
src/
  app/
    (auth)/login/        # Login pages and server actions
    (app)/onboarding/    # Profile setup
    (app)/matches/       # Ranked match list
    (app)/requests/      # Connection requests
    (app)/inbox/         # Messaging
    (app)/profile/       # Edit or hide profile
    admin/               # Moderation panel (role-protected)
    api/                 # Route handlers
  components/            # Shared UI components
  lib/
    db.ts                # Prisma client
    auth.ts              # Auth.js configuration
    matching.ts          # Hard filters and scoring (pure, no DB or UI code)
    validators.ts        # Zod schemas
    normalize-identifier.ts  # Phone and email normalization
prisma/
  schema.prisma
```

## How Matching Works

1. **Hard filters** remove candidates who can't realistically share a home: incompatible gender preferences, no budget overlap, a different city, or move-in dates too far apart.
2. **Soft preferences** are scored from 0 to 1 for each attribute:
   - Exact match (smoking, diet): `1` or `0`
   - Ordinal scales (cleanliness, social level): `1 - |a - b| / 4`
   - Sleep type: same = `1`, flexible = `0.7`, opposite = `0`
3. **Final score** is the weighted average, shown as a percentage:

   `score = Σ(weight × similarity) / Σ(weight)`

Matching logic lives in `src/lib/matching.ts` and has no database or UI dependencies, so it can be unit tested in isolation.

## Getting Started

### Prerequisites

- Node.js 20 or newer
- PostgreSQL 15 or newer (local, or a hosted service such as Neon or Supabase)
- npm, pnpm, or yarn

### Installation

```bash
git clone https://github.com/<your-username>/roommate-finder.git
cd roommate-finder
npm install
```

### Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

| Variable             | Description                                                |
| -------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`       | PostgreSQL connection string                               |
| `AUTH_SECRET`        | Random secret for Auth.js (`openssl rand -base64 32`)      |
| `SMS_PROVIDER_KEY`   | SMS OTP provider key (for example, Twilio Verify or MSG91) |
| `EMAIL_PROVIDER_KEY` | Email provider key for email OTP                           |
| `IMAGEKIT_*`         | ImageKit credentials for profile photos                    |

Never commit `.env*.local` files.

### Database setup

```bash
npx prisma migrate dev
npx prisma generate
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                | Purpose                                 |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Start the development server            |
| `npm run build`        | Build for production                    |
| `npm run start`        | Run the production build                |
| `npm run lint`         | Run ESLint                              |
| `npm run format`       | Format code with Prettier               |
| `npm run format:check` | Check formatting without changing files |
| `npm test`             | Run unit tests (matching logic)         |

## Contributing

1. Pull the latest `main` branch.
2. Create a branch with a descriptive prefix: `feat/`, `fix/`, `chore/`, `docs/`, or `refactor/`.
3. Make small, focused commits using [Conventional Commits](https://www.conventionalcommits.org/).
4. Run `npm run lint`, `npm run format:check`, and `npm test` before opening a pull request.
5. Open a pull request into `main`. Changes are merged only after review and approval.

Direct pushes to `main` are blocked.

## Security and Privacy

- Do not commit secrets or personal data.
- Report security issues privately to the maintainers rather than opening a public issue.
- Aadhaar numbers are never stored. Identity verification uses a KYC provider, and only a verified flag is saved.
- Users can delete their account and data at any time.

## License

Choose a license before making the repository public. Until then, all rights are reserved by the authors.
