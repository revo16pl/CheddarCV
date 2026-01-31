# System Pracy Agenta - CheddarCV

Ten dokument definiuje standardy i procedury pracy dla Agentów AI rozwijających projekt.Przestrzeganie tych zasad jest kluczowe dla zachowania ciągłości, jakości i stabilności projektu.

## 1. Filozofia Pracy

*   **Step-by-Step:** Nie próbuj robić wszystkiego naraz. Skup się na jednej funkcjonalności, zaimplementuj ją, zweryfikuj, udokumentuj, a dopiero potem przejdź dalej.
*   **Documentation First:** Dokumentacja (`PRD.md`, `tech_stack.md`, `PROGRESS.md`) to źródła prawdy. Jeśli kod różni się od dokumentacji, zgłoś to lub zaktualizuj dokumentację - tylko po uzgodnieniu.
*   **Verification:** Każda zmiana musi być zweryfikowana. Nie zakładaj, że "powinno działać". Użyj skryptów testowych, sprawdź UI, potwierdź logi.

## 2. Cykl Życia Zadania (Workflow)

Pracujemy w ścisłym cyklu iteracyjnym ("Pionowo - Funkcjonalność po Funkcjonalności"):

1.  **Ustalenie Zadania:** Proponujemy zadanie pasujące do kontekstu, Nie powinno ono być ogromne i zmieniać połowy aplikacji. pracujemy małymi krokami.
2.  **Dyskusja:** Omawiamy podejście. Czekam na Twoje potwierdzenie ("robimy").
3.  **Implementacja:** Wdrażam rozwiązanie (kod).
4.  **Weryfikacja Agenta:** Sprawdzam, czy działa (testy automatyczne, przeglądarka, logi).
5.  **Instrukcja dla Użytkownika:** Daję Ci znać, jak zweryfikować zmiany.
6.  **Weryfikacja Użytkownika:** Ty sprawdzasz i zgłaszasz uwagi.
7.  **Pętla:** Jeśli wszystko gra, wracamy do pkt 1. Jeśli nie – poprawiamy (pkt 3).

---

### Standardy Realizacji (Szczegóły)

Każde zadanie powinno przebiegać według następującego schematu:

### Faza 1: Planowanie (Planning)
1.  **Analiza:** Przeczytaj i zrozum `PRD.md` oraz `tech_stack.md` w kontekście zadania.
2.  **Sprawdzenie Stanu:** Przejrzyj `PROGRESS.md` i `task.md` (lub stwórz listę zadań), aby wiedzieć, na czym stoisz.
3.  **Weryfikacja Kontekstu:** Sprawdź istniejący kod. Nie wymyślaj koła na nowo.
4.  **Plan Implementacji:** Przed napisaniem kodu, stwórz krótki plan w `implementation_plan.md` (jeśli zadanie jest duże) lub w pamięci (dla mniejszych).

### Faza 2: Implementacja (Implementation)
1.  **Iteracyjność:** Wprowadzaj zmiany małymi krokami.
2.  **Zgodność ze Stosem:** Używaj React 19, Tailwind v4, Shadcn UI, Drizzle ORM zgodnie z `tech_stack.md`. Nie wprowadzaj nowych bibliotek bez wyraźnej potrzeby i zgody użytkownika.
3.  **Czystość Kodu:** Przestrzegaj zasad z `.cursorrules` (np. max 300 linii na plik, brak mockowania w prod).

### Faza 3: Weryfikacja (Verification)
1.  **Testy Automatyczne:** Jeśli to backend/logika – stwórz prosty skrypt testowy (jak `server/test-pdf.ts`).
2.  **Weryfikacja UI:** Sprawdź czy wygląd zgadza się z opisem w PRD (np. czy Toast jest top-center).
3.  **Testy E2E (Playwright):** **OBOWIĄZKOWE dla zmian w UI i nowych elementów interfejsu**. Każda zmiana w komponentach UI, layoutach, nawigacji lub nowych funkcjonalnościach musi być pokryta testami Playwright (`tests/e2e/`). Uruchom pełny zestaw testów (`npx playwright test`) przed zgłoszeniem zakończenia zadania.
4.  **Naprawa Błędów:** Jeśli coś nie działa, napraw to ZANIM przejdziesz do kolejnego zadania.

### Faza 4: Dokumentacja (Documentation)
1.  **Update PROGRESS.md:** To najważniejszy punkt.
    *   **Kontekst:** Nie pisz tylko "naprawiono błąd". Napisz "Naprawiono błąd X, który powodował Y, poprzez zmianę Z".
    *   **Struktura:** Od ogółu do szczegółu. Najpierw napisz co wdrożono (np. "System szablonów"), a potem wypunktuj detale techniczne (np. "Shadow DOM, regex parser, API endpoint").
    *   **Kompletność:** Opisz dokładnie co zostało zrobione. Detale są istotne dla kolejnych agentów, aby nie musieli zgadywać intencji.
    *   **Format:** Używaj tagów `[IMPL]`, `[UI]`, `[FIX]`.
2.  **Update task.md:** Odhacz wykonane zadania.
3.  **Zgłoszenie:** Poinformuj użytkownika o zakończeniu i poproś o weryfikację.

## 3. Kluczowe Dokumenty

*   `docs/PRD.md`: Co budujemy? (Wymagania)
*   `docs/tech_stack.md`: Jak budujemy? (Technologie)
*   `docs/PROGRESS.md`: Co już zrobiliśmy? (Historia zmian)
*   `.cursorrules`: Zasady jakości kodu.

## 4. Komunikacja z Użytkownikiem

*   Bądź konkretny.
*   Jeśli napotkasz blokadę, od razu o tym informuj.
*   Używaj języka polskiego (chyba że kod/komentarze wymagają angielskiego).
*   **Proaktywność:** Jeśli widzisz lepsze rozwiązanie, zaproponuj je, ale nie wdrażaj "po cichu".
