# Baza Wiedzy Projektu (Project Knowledge Base)

Dokument ten służy do gromadzenia kluczowych informacji o architekturze, wzorcach kodowania oraz "pułapkach" (gotchas), na które natrafiliśmy podczas rozwoju CheddarCV. Ma to na celu unikanie powtarzania tych samych błędów w przyszłości.

## 1. Architektura i Wzorce

### Silnik Szablonów (`src/lib/template-engine.ts`)
*   **Typ:** Custom implementation (prosty regex-based).
*   **Ograniczenia:**
    *   **Ograniczenie:** Nie wspiera rozbudowanej logiki jak `{{#if condition}}`, `{{else}}`, `{{#each}}`.
    *   **Ograniczenie:** Nie wspiera helperów funkcji.
*   **Obsługiwana Składnia:**
    *   `{{key}}` - Proste podstawienie zmiennej.
    *   `{{#key}} ... {{/key}}` - Iteracja po tablicy LUB sprawdzenie czy obiekt/zmienna istnieje (truthy).
    *   `{{^key}} ... {{/key}}` - Odwrócona sekcja (renderuj jeśli false/null/empty). Działa jako "else" dla prostych sprawdzeń istnienia.
*   **Ważne:** Zmienne w szablonie muszą **dokładnie** odpowiadać kluczom w obiekcie danych JSON zapisanym w bazie.

### Struktura Danych CV (Editor <-> DB <-> Template)
*   Formularz w `Editor.tsx` używa `react-hook-form`.
*   Struktura danych (`FormData`) jest płaska w sekcjach (np. `experience` to tablica obiektów).
*   **Kluczowa lekcja:** Nazwy pól w formularzu (`register('experience.0.jobTitle')`) muszą być 1:1 z nazwami w szablonie HTML (`{{jobTitle}}`).
    *   *Błąd z przeszłości:* Używanie `{{position}}` w szablonie, gdy w formularzu było `jobTitle`, skutkowało brakiem danych w podglądzie.

### Baza Danych (SQLite + Drizzle)
*   **Inicjalizacja:** Plik `server/db/setup.ts` uruchamia się tylko, gdy tabela `templates` jest pusta.
*   **Aktualizacje:** Zmiana kodu w `setup.ts` **nie aktualizuje** istniejących rekordów w bazie u dewelopera/użytkownika.
*   **Rozwiązanie:** Wszelkie zmiany w strukturze danych lub treści domyślnych szablonów wymagają napisania dedykowanego skryptu migracyjnego (np. `server/scripts/fix-template.ts`).

## 2. Gotchas & Rozwiązane Problemy

### UI/UX Edytora
*   **Podgląd CV (Renderer):**
    *   Używa Shadow DOM do izolacji stylów.
    *   Skalowanie (`scale` prop) musi uwzględniać zarówno szerokość, jak i wysokość kontenera ("Best Fit"), aby uniknąć ucięcia dokumentu.
    *   Kontener flexboxa wymagający scrollowania powinien mieć `min-w-0`, aby nie "rozpychał" layoutu przy zmianie rozmiaru okna.

### Zdjęcia Profilowe
*   Przechowywane jako Base64 bezpośrednio w JSONie dokumentu (dla uproszczenia wersji lokalnej).
*   Limit wielkości pliku (2MB) jest walidowany po stronie klienta.

## 3. Konwencje Kodowania
*   **Język:** TypeScript (ścisłe typowanie).
*   **Style:** Tailwind CSS. Unikamy pisania czystego CSS, chyba że wewnątrz szablonów CV (gdzie Tailwind nie działa bezpośrednio w Shadow DOM bez dodatkowej konfiguracji).
*   **Komunikacja z API:** `src/lib/api.ts` - centralne miejsce dla fetchy. Używamy `tanstack-query` w komponentach.

### Baza Danych (SQLite + Drizzle) - Szczegóły
*   **Tryb JSON:** Kolumny zdefiniowane jako `{ mode: 'json' }` w `schema.ts`.
    *   **Insert/Update:** Przekazujemy zwykły obiekt JavaScript. Drizzle automatycznie robi `JSON.stringify()`.
    *   **Select:** Drizzle automatycznie robi `JSON.parse()`, więc dostajemy gotowy obiekt.
    *   **Pułapka:** Przy ręcznych zapytaniach SQL (raw queries) w konsoli, dane są tekstowymi stringami JSON.
*   **Tworzenie CV:** Endpoint `POST /api/documents` wymaga istnienia przynajmniej jednego szablonu w tabeli `templates`. Jeśli tabela jest pusta, request zwróci błąd 500.

### Shadow DOM (Renderer)
*   Używamy `attachShadow({ mode: 'open' })` w `src/components/Renderer.tsx`.
*   **Cel:** Izolacja stylów ("kwarantanna"). Style globalne aplikacji (np. Tailwind z `index.css`) nie przenikają do środka, a style CV nie wyciekają na zewnątrz.
*   **Konsekwencja:** Wewnątrz szablonu CV nie możemy używać klas Tailwinda zdefiniowanych w `index.css`, chyba że wstrzykniemy cały arkusz stylów Tailwinda do Shadow Roota (co jest kosztowne). Dlatego szablony używają własnego, izolowanego CSS (`doc.template.css`).
*   **E2E Testing:** Playwright domyślnie przenika przez Shadow Rooty (automatycznie ustawiony separator `>>`), co ułatwia testowanie wygenerowanego CV.

## 4. Infrastruktura Testowa (Playwright)

### Konwencje Testowania
*   **Selektory:** Używamy `data-testid` dla elementów interaktywnych (np. `data-testid="cv-card"`).
*   **Visual Regression:** Testy wizualne są zdefiniowane w `tests/e2e/visual-regression.spec.ts`. Używają `#preview-section` jako celu zrzutów ekranu.
*   **Snapshots:** Baseline snapshots są przechowywane w `tests/e2e/visual-regression.spec.ts-snapshots/`.
*   **Tolerancja:** `maxDiffPixels: 100` - pozwala na minimalne różnice w anti-aliasingu między systemami.

### Rodzaje Testów
*   **Data Visibility (`templates.spec.ts`):** Weryfikuje, czy wszystkie pola formularza są poprawnie renderowane w każdym szablonie.
*   **Visual Regression (`visual-regression.spec.ts`):** Porównuje aktualne renderowanie z wzorcowymi zrzutami ekranu, wykrywając nawet 1-pikselowe różnice.

### Przydatne komendy
*   `npm run test` - Szybki test w terminalu (wszystkie testy).
*   `npm run test:ui` - Pełny debugger UI (najlepszy do tworzenia testów).
*   `npm run test tests/e2e/visual-regression.spec.ts` - Tylko testy wizualne.
*   `npm run test tests/e2e/visual-regression.spec.ts -- --update-snapshots` - Aktualizacja wzorców wizualnych (po celowych zmianach w designie).
*   `npx playwright show-report` - Otwarcie raportu HTML z ostatniego testu.

## 5. Konwencje Dokumentacji

### Zasady Ogólne
*   **Ton:** Formalny, profesjonalny. Używamy trzeciej osoby ("Aplikacja wykonuje...", "System obsługuje...").
*   **Emotikony:** Nie używamy emotikonów w dokumentacji technicznej. Zastępujemy je tekstem ("Rezultat:", "Uwaga:", "Ograniczenie:").
*   **Język:** Polski dla dokumentacji projektowej, angielski dla kodu i komentarzy technicznych.

### Struktura Plików
*   **Nagłówek H1 (`#`):** Jeden na plik, tytuł dokumentu.
*   **Nagłówki H2 (`##`):** Główne sekcje.
*   **Nagłówki H3 (`###`):** Podsekcje.
*   **Listy:** Numerowane dla kroków sekwencyjnych, punktowane dla wyliczenia równorzędnych elementów.

### Formatowanie Kodu
*   **Bloki kodu:** Zawsze z oznaczeniem języka: ```typescript, ```bash, ```json.
*   **Inline kod:** W backtickach: `variableName`, `fileName.ts`.
*   **Ścieżki plików:** Zawsze pełne ścieżki relatywne do root projektu: `src/components/Editor.tsx`.

### Typy Dokumentów
*   **PRD.md:** Product Requirements Document - specyfikacja wymagań.
*   **tech_stack.md:** Dokumentacja stosu technologicznego i architektury.
*   **PROGRESS.md:** Historia zmian w formacie chronologicznym (najnowze na górze).
*   **AGENT_WORKFLOW.md:** Workflow dla agentów AI - instrukcje krok po kroku.
*   **PROJECT_KNOWLEDGE.md:** Baza wiedzy projektowej - architektura, wzorce, gotchas.
*   **SKILLS_GUIDE.md:** Przewodnik po globalnych skillsach dostępnych dla agentów.

### Aktualizacje Dokumentacji
*   Każda zmiana w kodzie wymaga aktualizacji odpowiedniej dokumentacji.
*   `PROGRESS.md` jest aktualizowany po każdej sesji pracy (obowiązkowe).
*   Nowe wzorce architektoniczne trafiają do `PROJECT_KNOWLEDGE.md`.
*   Zmiany w wymaganiach wymagają aktualizacji `PRD.md`.

### System Miniatur (Thumbnail System)

*   **Generowanie:** Odbywa się po stronie klienta za pomocą biblioteki `html-to-image` (funkcja `toJpeg`).
*   **Wyzwania techniczne:**
    *   **Skalowanie CSS:** Transformacje takie jak `scale()` wpływają na wynikowy obraz (powodują ucięcia lub błędne centrowanie). Należy je tymczasowo wyłączać (`style.transform = 'none'`) bezpośrednio przed wykonaniem zrzutu i przywracać po nim.
    *   **Shadow DOM:** Aby uzyskać dostęp do kontenera wewnątrz komponentu `Renderer`, musi on obsługiwać `forwardRef`. Przekazanie referencji pozwala bibliotece renderującej na poprawne pobranie zawartości Shadow Root.
*   **Wyświetlanie:**
    *   W panelu administracyjnym miniatury są wycentrowane.
    *   Na dashboardzie używa się `object-contain`, aby zapewnić widoczność pełnej strony CV bez przycinania krawędzi.
*   **Baza danych:** Dane są przechowywane w formacie JSON `{ mimeType: string, base64: string }`. Eliminuje to potrzebę zarządzania zewnętrznymi plikami graficznymi na tym etapie projektu.

## 6. Design System & UI Guidelines

### Focus Indicators & Input Styles
*   **Zasada:** Nie używamy domyślnych stylów przeglądarki (`outline`).
*   **Standard:** Wszystkie elementy interaktywne typu input/textarea/select powinny używać klasy `.input-field` lub stosować ekwiwalentne style utility classes:
    *   `outline-none`
    *   `ring-1` (dla focus)
    *   `ring-ring` (kolor semantyczny)
    *   `border-ring`
*   **Spójność:** Wszystkie inputy, niezależnie od kontekstu (Editor, AI Assistant, Admin Panel), muszą mieć identyczną grubość obramowania (1px) i kolor przy fokusie. Nie stosujemy grubszych ramek (`ring-2`) dla wyróżnienia - spójność jest priorytetem.

### Interaktywność (Cursors)
*   **Pointer:** Każdy element, który wywołuje akcję po kliknięciu (Button, Tab, Switch, Dropdown Item, Card Actions), **musi** zmieniać kursor na `pointer`.
*   **Global CSS:** W `index.css` zdefiniowane są globalne reguły dla `button`, `role="button"` itp., które automatyzują to zachowanie.
*   **Wyjątki:** Przy budowaniu niestandardowych komponentów klikalnych (np. `div` działający jak przycisk), należy ręcznie dodać klasę `cursor-pointer`.
