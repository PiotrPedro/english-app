# English Coach

Osobista aplikacja do nauki angielskiego na telefon (PWA – instalowana z przeglądarki, działa offline).

## Co zawiera
- **Lekcje** – materiał z prywatnych zajęć. Notatki wklejasz w aplikacji, a Claude zamienia je na słówka z przykładami, powiązane słowa (rozszerzenie), zwroty, zdania do tłumaczenia, gramatykę i pytania do dyskusji.
- **Codzienna sesja** – powtórki według algorytmu FSRS przeplatane nowymi kartami z lekcji, bazy i gramatyki.
- **Zdania** – 18 schematów budowania zdań (czasy, pytania, modalne, warunkowe…) z ćwiczeniami PL→EN oraz czasowniki nieregularne.
- **Baza** – ok. 750 najpotrzebniejszych słów w tematach i ok. 170 klasycznych zwrotów.
- Ćwiczenia: wybór znaczenia, tłumaczenie PL→EN, luki w zdaniach, dyktando ze słuchu, układanie zdań z kafelków, formy czasowników. Wymowa przez lektora, mikrofon do mówienia.

## Uruchomienie
Statyczna strona – bez kompilacji. GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`.

Lokalnie: `python3 -m http.server` i otwórz http://localhost:8000.

## Pliki
- `data/words.js`, `data/phrases.js` – baza słówek i zwrotów (format `english|polski`)
- `data/grammar.js` – schematy zdań i czasowniki nieregularne
- `data/lessons.js` – lekcje wbudowane
- `js/` – logika aplikacji (`srs.js` harmonogram powtórek, `session.js` ćwiczenia, `importer.js` dodawanie lekcji)
