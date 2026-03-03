# CheddarCV

CheddarCV to lokalna aplikacja webowa do tworzenia i edycji CV z podglądem na żywo, eksportem PDF i wsparciem AI.

## Co potrafi

- tworzenie i zarządzanie wieloma dokumentami CV,
- edytor CV z podglądem live,
- wybór i edycja szablonów,
- eksport do PDF,
- wersjonowanie zmian CV,
- AI Assistant do optymalizacji CV pod ofertę pracy.

## Stack

- Frontend: React + Vite + TypeScript + Tailwind + shadcn/ui
- Backend: Fastify + TypeScript
- Baza danych: SQLite (`cheddar.db`) + Drizzle ORM
- Testy E2E: Playwright

## Wymagania

- Node.js 20+ (zalecane LTS)
- npm 10+
- macOS/Linux/Windows

## Szybki start

```bash
git clone https://github.com/revo16pl/CheddarCV.git
cd CheddarCV
npm install
npx drizzle-kit push
npm run dev
```

Po uruchomieniu:

- frontend: `http://localhost:5173`
- backend API: `http://localhost:3000`

Vite ma ustawiony proxy `/api -> http://localhost:3000`, więc frontend i backend działają razem po `npm run dev`.

## Konfiguracja AI (OpenAI)

Aplikacja nie używa `.env` do klucza OpenAI. Klucz ustawiasz w panelu admina:

1. Wejdź na `http://localhost:5173/admin`
2. Wklej `OpenAI API Key`
3. Zapisz ustawienia

Klucz jest zapisywany lokalnie w SQLite (`settings.api_key`).

## Komendy developerskie

```bash
npm run dev       # frontend + backend (watch)
npm run dev:client
npm run dev:server
npm run lint
npm run build
npm test
npm run test:ui
```

## Testy E2E (Playwright)

Przy pierwszym uruchomieniu testów może być potrzebna instalacja przeglądarki:

```bash
npx playwright install
npm test
```

## Struktura projektu

```text
src/        # frontend React
server/     # backend Fastify + DB + serwisy
tests/e2e/  # testy Playwright
docs/       # dokumentacja projektu
```

## Bezpieczeństwo

Przed wypchnięciem zmian do Git:

- upewnij się, że nie commitujesz `.env*`, lokalnych ustawień IDE i raportów testów,
- nie commituj `cheddar.db` z realnym kluczem API,
- rotuj klucz OpenAI, jeśli był kiedykolwiek zapisany w niepewnym miejscu.

Repo ma skonfigurowane `.gitignore` pod najczęstsze lokalne i wrażliwe pliki.
