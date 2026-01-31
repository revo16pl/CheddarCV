# Product Requirements Document (PRD)

**Nazwa Projektu:** CheddarCV\
**Wersja:** 1.1\
**Typ Aplikacji:** Webowa (Localhost / SPA)\
**Data:** 2026-01-22

---

## 1. Cel Produktu

Aplikacja "CheddarCV" to lokalne narzędzie umożliwiające tworzenie, edycję i personalizację dokumentów CV. System integruje edytor danych z podglądem na żywo (WYSIWYG) oraz moduł AI wspierający dopasowanie treści do ofert pracy. Aplikacja stawia na prywatność (dane lokalne) i prostotę obsługi.

## 2. Architektura Systemu

System składa się z trzech głównych modułów:

1. **Dashboard:** Centrum zarządzania listą plików CV.
2. **Edytor:** Środowisko robocze podzielone na panel edycji danych i podgląd wizualny szablonu.
3. **Panel Administracyjny:** Moduł konfiguracji technicznej (API) i dodawania surowych szablonów HTML.

### 2.1. Warstwa Danych (lokalna baza danych)

Aplikacja posiada lokalną warstwę trwałości danych opartą o **SQLite** (baza danych zapisywana lokalnie na komputerze użytkownika). Warstwa danych odpowiada za:

- przechowywanie dokumentów CV (dane formularzy, metadane, status, wybrany szablon),
- przechowywanie szablonów HTML/CSS,
- przechowywanie konfiguracji API.

Aplikacja jest uruchamiana w środowisku lokalnym, które umożliwia trwały zapis i odczyt danych w pliku bazy **SQLite** na urządzeniu użytkownika.

---

## 3. Wymagania Funkcjonalne (Functional Requirements)

### 3.1. Dashboard (Zarządzanie Plikami)

- **FR-01: Widok Grid.** Prezentacja dokumentów w formie siatki kart.
- **FR-02: Karta CV.** Każdy element siatki zawiera:
  - Miniaturę (automatycznie generowany podgląd ostatniej zapisanej wersji).
  - Metadane: Nazwa pliku, Data modyfikacji, Status (Draft/Gotowe — wynik pola `isReady`).
  - Akcje: Przycisk "Edytuj" (Primary), Ikony "Pobierz PDF", "Duplikuj", "Usuń" (Secondary).
- **FR-03: Nowy Dokument.** Funkcja "Utwórz nowe CV" generuje pustą instancję z domyślnymi placeholderami i przekierowuje do Edytora.

### 3.2. Edytor – Sterowanie Globalne

- **FR-04: Nagłówek (Sticky).** Element stale widoczny zawierający:
  - Edytowalną nazwę pliku (zmiana "in-place").
  - Przycisk powrotu do Dashboardu (z ostrzeżeniem o niezapisaniu).
  - Przycisk "Zapisz" (Manualny zapis stanu z wyborem statusu Draft/Gotowe — ustawia pole `isReady`).

### 3.3. Edytor – Panel Treści (Wprowadzanie Danych)

Panel prawy obsługuje wprowadzanie danych poprzez formularze z podziałem na sekcje.

- **FR-05: Dane Osobowe i Zdjęcie.**
  - Inputy tekstowe: Imię, Nazwisko, Tytuł zawodowy, Telefon, Email, Lokalizacja.
    * **Linki:** lista linków (Label + URL) z możliwością dodawania i usuwania pozycji.
  - **Upload Zdjęcia:** Prosty przycisk "Wgraj zdjęcie". Obsługa plików JPG/PNG. Plik jest konwertowany do formatu tekstowego i przechowywany w strukturze danych CV. Brak funkcji kadrowania/edycji wewnątrz aplikacji.
  - **Limit rozmiaru pliku:** maks. 2 MB. Po przekroczeniu limitu aplikacja pokazuje Toast z komunikatem o błędzie i nie zapisuje zdjęcia.
- **FR-06: Pola Rich Text.** Prosty edytor tekstu sformatowanego (tylko: bold, lista punktowana, kursywa) dla sekcji "Podsumowanie Zawodowe".
* **FR-06a: Sanityzacja Rich Text.** Aplikacja zapisuje i renderuje Rich Text wyłącznie w dozwolonym podzbiorze formatowania (pogrubienie, kursywa, lista punktowana). Wszystkie inne tagi/atrybuty HTML są usuwane przy zapisie lub renderowaniu.
* **FR-06b: Minimalny edytor Rich Text dla opisów.** Pola Rich Text (w tym "Podsumowanie Zawodowe" oraz opisy w sekcjach typu Doświadczenie/Projekty/Edukacja, jeśli dany opis jest Rich Text) udostępniają minimalny pasek narzędzi:
  - **B (Bold)** — pogrubienie zaznaczonego tekstu.
  - **I (Italic)** — kursywa zaznaczonego tekstu.
  - **Lista punktowana** — zamiana zaznaczonego wielowierszowego tekstu na listę wypunktowaną.
  - Zachowanie listy: każda linia (oddzielona Enterem) staje się osobnym punktem listy.
  - Dozwolone znaczniki w zapisie: `<strong>/<b>`, `<em>/<i>`, `<ul>`, `<li>`, oraz (opcjonalnie dla łamania linii) `<p>` i/lub `<br>`.
- **FR-07: Listy Dynamiczne.** Obsługa sekcji powtarzalnych (Doświadczenie, Edukacja, Umiejętności, Języki, Projekty).
  - Możliwość dodawania i usuwania pozycji.

### 3.4. Edytor – Panel Szablonów (Warstwa Wizualna)

- **FR-08: Biblioteka.** Lista dostępnych szablonów wyświetlana jako miniatury.
- **FR-09: Renderowanie Live.** Wybór szablonu natychmiast aktualizuje wygląd dokumentu w panelu podglądu, wstrzykując dane z formularzy w odpowiednie miejsca w kodzie HTML szablonu.

### 3.5. Edytor – Asystent AI (Optymalizacja)

- **FR-10: Input.** Pola na wklejenie "Oferty Pracy" oraz "Dodatkowych Instrukcji".
- **FR-11: Wyzwalacz.** Przycisk "Uruchom AI".
- **FR-12: Strukturalna odpowiedź (JSON).** Moduł AI musi zwracać dane w ścisłym formacie JSON, który mapuje strukturę formularza (np. oddzielne pola dla "Firma", "Stanowisko", "Opis").
- **FR-13: Aplikacja Zmian.** Przycisk "Zastosuj" parsuje otrzymany JSON i nadpisuje wartości w formularzach edytora.
- **FR-14: Bullshit Detector.** Wyświetlanie tekstowej listy zdiagnozowanych błędów pod sekcją inputów (zwróconej jako osobne pole w JSON).

### 3.6. Zapis i Eksport

- **FR-15: Walidacja Zapisu.**
  - Status "Draft": Można zapisać w dowolnym momencie.
  - Status "Gotowe": Blokada zapisu, jeśli kluczowe pola (Imię, Nazwisko, Email) są puste.
- **FR-16: Eksport PDF (WYSIWYG).**
    * Generowanie pliku PDF bezpośrednio z widoku podglądu (DOM).
    * Mechanizm musi gwarantować, że plik PDF wygląda identycznie jak podgląd w aplikacji (pixel-perfect).
    * **FR-16a: Wielostronicowość.** Eksport wspiera CV o długości **do 3 stron A4**. Jeśli dokument przekracza 3 strony, aplikacja pokazuje czytelny komunikat i nie wykonuje eksportu.
- **FR-17: Brak Auto-save.** Aplikacja nie zapisuje danych automatycznie. Zamknięcie karty/przeglądarki bez kliknięcia "Zapisz" skutkuje utratą postępu.** Aplikacja nie zapisuje danych automatycznie. Zamknięcie karty/przeglądarki bez kliknięcia "Zapisz" skutkuje utratą postępu.

### 3.7. Panel Administracyjny

- **FR-18: Konfiguracja API.** Formularz do wprowadzenia i zapisu klucza API.
- **FR-19: Zarządzanie Szablonami (Kod).**
    * Pole tekstowe umożliwiające wklejenie surowego kodu HTML/CSS nowego szablonu.
    * System musi walidować, czy wklejony kod zawiera wymagane znaczniki zmiennych (placeholdery).
    * **Walidacja bezpieczeństwa szablonu:** system blokuje zapis szablonu, jeśli zawiera niedozwolone elementy aktywne (np. `<script>`, osadzenia typu `<iframe>`, atrybuty zdarzeń typu `onclick=`).

### 3.8. Specyfikacja Techniczna Szablonów (Data Binding)

Definicja sposobu łączenia danych z widokiem.

- **FR-20: System Zmiennych.** Szablony HTML muszą używać ustalonej składni placeholderów, które silnik aplikacji podmienia na dane użytkownika:
  - Pola proste: `{{section.field}}` (np. `{{personal.firstName}}`).
  - Sekcje list (powtarzalne): blok `{{#section}} ... {{/section}}` (np. `{{#experience}} ... {{/experience}}`), gdzie zawartość bloku jest powielana dla każdej pozycji listy, a w środku można używać placeholderów pól elementu (np. `{{company}}`, `{{position}}`, `{{description}}`).
  - **Reguły pustych wartości:** jeśli pole jest puste, placeholder jest podmieniany na pusty tekst; jeśli lista jest pusta, blok `{{#section}} ... {{/section}}` nie renderuje nic.
- **FR-21: Semantyka.** Wklejany kod HTML szablonów musi być zgodny ze standardami semantycznymi (użycie tagów `<h1>-<h6>`, `<ul>`, `<li>`, `<article>`) w celu zapewnienia czytelności dla systemów ATS po wyeksportowaniu do PDF.

### 3.9. Trwałość Danych

- **FR-22: Trwały zapis dokumentów.** Kliknięcie "Zapisz" zapisuje dokument CV do bazy SQLite, tak aby po ponownym uruchomieniu aplikacji dane były dostępne.
- **FR-23: Odczyt przy starcie.** Dashboard ładuje listę dokumentów z bazy SQLite wraz z metadanymi (nazwa, data modyfikacji, status) oraz miniaturą.
- **FR-24: Duplikowanie dokumentu.** Akcja "Duplikuj" tworzy nowy rekord dokumentu w SQLite, kopiując dane i szablon; nowy dokument otrzymuje nowy identyfikator oraz zaktualizowaną datę modyfikacji.
- **FR-25: Usuwanie dokumentu.** Akcja "Usuń" usuwa dokument z SQLite.
- **FR-26: Zapis szablonów.** Szablony dodane w Panelu Administracyjnym są zapisywane w SQLite i dostępne w Edytorze.
- **FR-27: Zapis konfiguracji API.** Klucz API zapisany w Panelu Administracyjnym jest przechowywany w SQLite.
- **FR-28: Spójność miniatur.** Miniatura dokumentu na Dashboardzie ma odzwierciedlać **ostatnią zapisaną** wersję dokumentu (stan w SQLite), a nie stan niezapisany w Edytorze.
- **FR-29: Generowanie miniatur.** Miniatura dokumentu jest generowana lub odświeżana **w momencie zapisu** dokumentu (po udanym zakończeniu operacji "Zapisz"). Miniatura ma być możliwie lekka i szybka do wczytania na Dashboardzie (preferowany format: `image/jpeg`).
- **FR-30: Powiązania szablonów z dokumentami.** Aplikacja nie pozwala usunąć szablonu, jeśli jest on przypisany do co najmniej jednego dokumentu CV (zapobiega "osieroconym" dokumentom).

---

## 4. Wymagania Niefunkcjonalne

- **NFR-01: Layout Split View.** Lewa strona: Podgląd A4 (skalowalny). Prawa strona: Narzędzia i formularze (scrollowalna).
- **NFR-02: Obsługa Błędów (Feedback).** W przypadku błędów systemowych (np. błąd API, błąd generowania PDF) aplikacja wyświetla tymczasowe powiadomienia typu "Toast" z jasnym komunikatem dla użytkownika.
- **NFR-03: Ostrzeżenia o niezapisaniu.** Aplikacja wyświetla ostrzeżenie o niezapisanych zmianach przy próbie wyjścia z Edytora do Dashboardu, jeśli w Edytorze istnieją zmiany niezapisane.
- **NFR-04: Lokalność.** Wszystkie dane (w tym wgrane zdjęcia w Base64) przechowywane są lokalnie w bazie **SQLite** działającej na komputerze użytkownika. Brak zewnętrznego backendu bazodanowego.

### Wydajność i płynność

- **NFR-05: Płynność edycji.** Zmiany w formularzach nie mogą powodować zauważalnych opóźnień w interfejsie.
- **NFR-06: Renderowanie Live bez przycięć.** Podgląd CV aktualizuje się szybko po zmianach danych lub szablonu, bez widocznych przycięć.
- **NFR-07: Skala typowego CV.** Aplikacja działa stabilnie dla typowych CV (wiele pozycji w listach: doświadczenie/edukacja/projekty).

### Trwałość i integralność danych

- **NFR-08: Trwałość po restarcie.** Wszystko, co zostało zapisane, jest dostępne po ponownym uruchomieniu aplikacji.
- **NFR-09: Atomowość zapisu.** Zapis dokumentu jest wykonywany w sposób "wszystko albo nic" (brak pół-zapisów).
- **NFR-10: Odporność na błąd zapisu.** W razie błędu zapisu aplikacja pokazuje komunikat, a niezapisany stan w Edytorze pozostaje dostępny do dalszej pracy.

### Bezpieczeństwo i prywatność

- **NFR-11: Brak aktywnego HTML.** Aplikacja nie wykonuje aktywnych elementów HTML ani w treściach Rich Text, ani w szablonach (obowiązuje sanityzacja/walidacja).
- **NFR-12: Minimalizacja danych dla AI.** Do Asystenta AI nie są wysyłane dane kontaktowe (email/telefon), lokalizacja ani zdjęcie; wysyłany jest wyłącznie kontekst potrzebny do optymalizacji treści CV (wybrane sekcje: tytuł zawodowy, podsumowanie, doświadczenie, edukacja, umiejętności, języki, projekty).
- **NFR-13: Ochrona klucza API.** Klucz API nie jest logowany ani wyświetlany w pełnej postaci po zapisie (np. maskowanie w UI).

### Kompatybilność

- **NFR-14: Chromium-first.** Aplikacja jest wspierana na desktopowych przeglądarkach opartych o silnik Chromium (np. Chrome/Edge/Brave). Inne przeglądarki są poza zakresem gwarancji.

### Eksport PDF

- **NFR-15: Spójność WYSIWYG.** Eksport PDF ma możliwie wiernie odwzorowywać podgląd (układ, odstępy, typografia).
- **NFR-16: Odporność eksportu.** Błąd eksportu PDF nie psuje dokumentu ani nie blokuje dalszej pracy; aplikacja pokazuje czytelny komunikat.

### Dostępność (podstawowa)

- **NFR-17: Klawiatura i fokus.** Podstawowe elementy interfejsu są obsługiwalne klawiaturą, a fokus jest widoczny.
- **NFR-18: Etykiety pól.** Wszystkie pola formularzy mają etykiety (label) i czytelne komunikaty błędów.

### Niezawodność modułu AI

- **NFR-19: AI nie blokuje edycji.** Awaria modułu AI nie blokuje pracy w Edytorze.
- **NFR-20: Czytelne błędy AI.** Komunikat błędu AI jasno wskazuje przyczynę i możliwe działanie użytkownika (np. sprawdź klucz, spróbuj ponownie).

---

## 5. Specyfikacja Widoków (Kluczowe Ekrany)

### 1. Dashboard

- **Grid:** Karty z podglądem CV.
- **Empty State:** Jeśli brak plików, duży przycisk "Utwórz pierwsze CV".

### 2. Edytor - Panel Narzędzi (Prawy)

- **Zakładka Treść:** Akordeony. W sekcji "Dane Osobowe" widoczny przycisk [Wgraj Zdjęcie] oraz podgląd miniatury wgranego pliku.
- **Zakładka AI:** Wyraźnie wydzielona sekcja wyników. Przycisk "Zastosuj" dostępny tylko po udanym wygenerowaniu treści przez AI.

### 3. Edytor - Panel Podglądu (Lewy)

- **Kontener:** Wyśrodkowana kartka w formacie A4.
- **Zachowanie:** Skaluje się (zoom in/out), aby zawsze mieścić się w widoku, niezależnie od wielkości okna przeglądarki.

---

## 6. Słownik pojęć (definicje)

Poniższe pojęcia są używane w dokumencie w znaczeniach jak niżej:

- **Dashboard** — ekran zarządzania listą dokumentów CV (grid kart), z akcjami: Edytuj / Pobierz PDF / Duplikuj / Usuń.
- **Edytor** — ekran edycji pojedynczego dokumentu CV w układzie split view: podgląd + formularze.
- **Panel Administracyjny** — ekran do konfiguracji klucza API i dodawania szablonów HTML/CSS.
- **Dokument CV** — pojedynczy zapis CV (dane formularzy + metadane + powiązany szablon), przechowywany w SQLite.
- **Nazwa pliku** — nazwa dokumentu CV widoczna w UI (nie jest nazwą pliku systemowego).
- **Draft** — status dokumentu umożliwiający zapis zawsze, bez walidacji pól kluczowych.
- **Gotowe** — status dokumentu, przy którym zapis jest blokowany, jeśli pola kluczowe (Imię, Nazwisko, Email) są puste.
- **Zapisz** — ręczna akcja użytkownika, która utrwala aktualny stan dokumentu w SQLite.
- **Ostrzeżenie o niezapisaniu** — komunikat/confirm w momencie wyjścia do Dashboardu, jeśli w Edytorze istnieją zmiany niezapisane.
  - Za "zmiany niezapisane" uznaje się każdą zmianę danych formularza, zmianę wybranego szablonu oraz zastosowanie zmian z AI od ostatniego kliknięcia "Zapisz".
- **Miniatura** — podgląd na karcie dokumentu w Dashboardzie, reprezentujący ostatnio zapisany stan.
- **Szablon** — zestaw HTML/CSS, który definiuje wygląd CV i zawiera placeholdery danych.
- **Placeholder** — znacznik w HTML szablonu w formie `{{section.field}}`, podmieniany przez silnik renderujący.
- **Renderowanie Live** — natychmiastowa aktualizacja podglądu CV po zmianie danych w formularzu lub po zmianie szablonu.
- **WYSIWYG** — podgląd w Edytorze ma odpowiadać wyglądowi eksportu PDF.
- **Eksport PDF (WYSIWYG)** — generowanie PDF na podstawie DOM podglądu tak, aby wynik był zgodny z widokiem podglądu.
- **Asystent AI** — moduł, który przyjmuje tekst oferty pracy + instrukcje i zwraca propozycje zmian w formacie JSON.
- **Strukturalna odpowiedź (JSON)** — odpowiedź AI w ustalonym formacie, mapującym się na pola formularza.
- **Bullshit Detector** — lista błędów/ryzyk wykrytych w treści (np. nadużycia, niespójności), zwrócona jako osobne pole w JSON.
- **Toast** — krótkie powiadomienie o zdarzeniu/błędzie.
- **SQLite** — lokalna baza danych używana do trwałego przechowywania dokumentów, szablonów i konfiguracji.
- **Szablon systemowy** — wbudowany szablon dostarczany razem z aplikacją, którego nie można edytować ani usunąć z poziomu UI (readonly). 
  - **Wymagalność pól:** Szablon systemowy musi obsługiwać i poprawnie wyświetlać **wszystkie** pola dostępne w formularzach aplikacji, w tym opcjonalne (języki, certyfikaty, projekty, zainteresowania, RODO, poziomy umiejętności). Jeśli pole jest puste, nie powinno być renderowane, ale szablon musi być przygotowany na jego wyświetlenie.

---

## 7. Typy danych i struktury

### 7.1. Typy domenowe (logiczne) — pola

#### 7.1.1. Flaga statusu dokumentu

- `isReady` — czy dokument ma status „Gotowe” — **boolean**
  - `false` = Draft
  - `true` = Gotowe

#### 7.1.2. CvDocument (Dokument CV)

- `id` — unikalny identyfikator dokumentu — **string** (wymagane)
- `fileName` — nazwa dokumentu w UI — **string** (wymagane)
- `isReady` — czy dokument ma status „Gotowe” — **boolean** (wymagane)
- `templateId` — identyfikator wybranego szablonu — **string** (wymagane)
- `createdAt` — data utworzenia — **datetime-string (ISO-8601)** (wymagane)
- `updatedAt` — data ostatniego zapisu — **datetime-string (ISO-8601)** (wymagane)
- `data` — dane formularza CV — **object (CvData)** (wymagane)
- `thumbnail` — miniatura ostatnio zapisanej wersji — **object (Thumbnail)** (opcjonalne)

#### 7.1.3. Thumbnail (Miniatura)

- `mimeType` — typ pliku miniatury (`image/png` lub `image/jpeg`) — **string** (wymagane)
- `base64` — treść obrazu w base64 — **string** (wymagane)

#### 7.1.4. CvData (Dane formularza)

- `personal` — dane osobowe — **object (PersonalInfo)** (wymagane)
- `summary` — podsumowanie zawodowe (rich text) — **object (RichText)** (wymagane)
- `experience` — lista doświadczeń — **array of ExperienceItem** (wymagane; może być pusta)
- `education` — lista edukacji — **array of EducationItem** (wymagane; może być pusta)
- `skills` — lista umiejętności — **array of SkillItem** (wymagane; może być pusta)
- `languages` — lista języków — **array of LanguageItem** (wymagane; może być pusta)
- `projects` — lista projektów — **array of ProjectItem** (wymagane; może być pusta)

#### 7.1.5. PersonalInfo (Dane osobowe)

- `firstName` — imię — **string** (wymagane)
- `lastName` — nazwisko — **string** (wymagane)
- `jobTitle` — tytuł zawodowy — **string** (wymagane)
- `phone` — numer telefonu — **string** (wymagane)
- `email` — adres email — **string** (wymagane)
- `location` — lokalizacja (miasto/kraj) — **string** (wymagane)
- `links` — lista linków — **array of LinkItem** (wymagane; może być pusta)
- `photo` — zdjęcie — **object (PhotoAsset)** (opcjonalne)

#### 7.1.6. LinkItem (Link)

- `label` — etykieta (np. „LinkedIn”) — **string** (wymagane)
- `url` — adres URL — **string** (wymagane)

#### 7.1.7. PhotoAsset (Zdjęcie)

- `mimeType` — typ pliku (`image/jpeg` lub `image/png`) — **string** (wymagane)
- `base64` — treść obrazu w base64 (konwencja: bez prefiksu `data:`) — **string** (wymagane)
- `fileName` — oryginalna nazwa pliku — **string** (opcjonalne)

#### 7.1.8. RichText (Tekst formatowany)

- `format` — zawsze `html` — **string** (wymagane)
- `value` — HTML fragment (dozwolone: pogrubienie, kursywa, lista punktowana) — **string** (wymagane)

#### 7.1.9. ExperienceItem (Doświadczenie)

- `id` — identyfikator pozycji — **string** (wymagane)
- `company` — firma — **string** (wymagane)
- `position` — stanowisko — **string** (wymagane)
- `location` — lokalizacja — **string** (wymagane)
- `startMonth` — miesiąc startu w formacie `YYYY-MM` — **string** (wymagane)
- `endMonth` — miesiąc końca w formacie `YYYY-MM` — **string** (opcjonalne)
- `isCurrent` — czy pozycja trwa obecnie (brak `endMonth`) — **boolean** (wymagane)
- `description` — opis (rich text) — **object (RichText)** (wymagane)

#### 7.1.10. EducationItem (Edukacja)

- `id` — identyfikator pozycji — **string** (wymagane)
- `school` — szkoła/uczelnia — **string** (wymagane)
- `degree` — stopień/tytuł — **string** (wymagane)
- `fieldOfStudy` — kierunek/specjalizacja — **string** (wymagane)
- `startMonth` — miesiąc startu w formacie `YYYY-MM` — **string** (wymagane)
- `endMonth` — miesiąc końca w formacie `YYYY-MM` — **string** (opcjonalne)
- `isCurrent` — czy nauka trwa obecnie (brak `endMonth`) — **boolean** (wymagane)
- `description` — opis (rich text) — **object (RichText)** (opcjonalne)

#### 7.1.11. SkillItem (Umiejętność)

- `id` — identyfikator pozycji — **string** (wymagane)
- `name` — nazwa umiejętności — **string** (wymagane)
- `level` — poziom (jeśli UI go przewiduje) — **string** (opcjonalne)

#### 7.1.12. LanguageItem (Język)

- `id` — identyfikator pozycji — **string** (wymagane)
- `name` — nazwa języka — **string** (wymagane)
- `level` — poziom (np. B2/C1) — **string** (wymagane)

#### 7.1.13. ProjectItem (Projekt)

- `id` — identyfikator pozycji — **string** (wymagane)
- `name` — nazwa projektu — **string** (wymagane)
- `role` — rola w projekcie — **string** (wymagane)
- `description` — opis (rich text) — **object (RichText)** (wymagane)
- `link` — link do projektu — **string** (opcjonalne)

#### 7.1.14. Template (Szablon)

- `id` — identyfikator szablonu — **string** (wymagane)
- `name` — nazwa szablonu — **string** (wymagane)
- `html` — surowy HTML z placeholderami — **string** (wymagane)
- `css` — surowy CSS — **string** (wymagane)
- `createdAt` — data utworzenia — **datetime-string (ISO-8601)** (wymagane)
- `updatedAt` — data modyfikacji — **datetime-string (ISO-8601)** (wymagane)
- `thumbnail` — miniatura szablonu — **object (Thumbnail)** (opcjonalne)

#### 7.1.15. AI

**AiRequest (wejście do AI)**

- `jobOfferText` — treść oferty pracy — **string** (wymagane)
- `extraInstructions` — dodatkowe instrukcje użytkownika — **string** (wymagane; może być puste)
- `cvContext` — kontekst CV wysyłany do AI (wybrane sekcje, bez danych kontaktowych i zdjęcia) — **object (AiCvContext)** (wymagane)

**AiResponse (wyjście z AI)**

- `updatedCvData` — dane CV po optymalizacji — **object (CvData)** (wymagane)
- `bullshit` — lista wykrytych problemów — **array of BullshitIssue** (wymagane; może być pusta)

**AiCvContext (kontekst CV dla AI)**

- `jobTitle` — tytuł zawodowy — **string** (wymagane)
- `summary` — podsumowanie (rich text) — **object (RichText)** (wymagane)
- `experience` — lista doświadczeń — **array of ExperienceItem** (wymagane; może być pusta)
- `education` — lista edukacji — **array of EducationItem** (wymagane; może być pusta)
- `skills` — lista umiejętności — **array of SkillItem** (wymagane; może być pusta)
- `languages` — lista języków — **array of LanguageItem** (wymagane; może być pusta)
- `projects` — lista projektów — **array of ProjectItem** (wymagane; może być pusta)

**BullshitIssue (pozycja listy)**

- `message` — opis problemu — **string** (wymagane)
- `section` — nazwa sekcji (np. `experience`, `summary`) — **string** (opcjonalne)
- `fieldPath` — ścieżka do pola (np. `experience[0].description`) — **string** (opcjonalne)

---

### 7.2. Model przechowywania w lokalnej bazie danych (SQLite)

Poniżej opis, **co** jest przechowywane w bazie (bez narzucania konkretnego schematu SQL).

#### 7.2.1. Rekord dokumentu CV
- `id` — klucz główny dokumentu — **string**
- `fileName` — nazwa dokumentu w UI — **string**
- `isReady` — status „Gotowe” — **boolean**
- `templateId` — powiązany szablon — **string**
- `data` — pełne dane formularza (CvData) — **object (CvData)**
- `thumbnail` — miniatura dokumentu — **object (Thumbnail)** (opcjonalne)
- `createdAt` — data utworzenia — **datetime-string (ISO-8601)**
- `updatedAt` — data ostatniego zapisu — **datetime-string (ISO-8601)**

#### 7.2.2. Rekord szablonu
- `id` — klucz główny szablonu — **string**
- `name` — nazwa szablonu — **string**
- `html` — kod HTML — **string**
- `css` — kod CSS — **string**
- `thumbnail` — miniatura szablonu — **object (Thumbnail)** (opcjonalne)
- `createdAt` — data utworzenia — **datetime-string (ISO-8601)**
- `updatedAt` — data modyfikacji — **datetime-string (ISO-8601)**

#### 7.2.3. Rekord ustawień
- `apiKey` — klucz API — **string**
- `updatedAt` — data modyfikacji — **datetime-string (ISO-8601)**

### 7.3. Reguły walidacji danych (z PRD)

- Dla `isReady = true` (status „Gotowe”): `personal.firstName`, `personal.lastName`, `personal.email` muszą być niepuste.
- Upload zdjęcia: dopuszczalne typy `image/jpeg`, `image/png`.
- Daty (doświadczenie/edukacja):
  - `startMonth` i `endMonth` muszą mieć format `YYYY-MM`.
  - Jeśli `isCurrent = true`, to `endMonth` musi być puste.
  - Jeśli `endMonth` jest podane, nie może być wcześniejsze niż `startMonth`.

