# Dopłatometr (`doplatometr.pl`)

Proste, w 100% lokalne narzędzie w przeglądarce dla sprzedawców Allegro. Analizuje wyeksportowany plik CSV z rozliczeń i w kilka sekund wyodrębnia:

- **Dopłaty gabarytowe i wagowe** (DPD, InPost, DHL, Allegro Delivery, Poczta, GLS, UPS, FedEx, ORLEN Paczka),
- **Opłaty za podjazdy kuriera**,
- **Promowanie ofert bez sprzedaży** (wyróżnienia, pakiety, opłaty utrzymaniowe dla ofert bez wykrytej sprzedaży w analizowanym pliku),
- **Pozostałe korekty i niestandardowe opłaty dodatkowe**.

Wersja online: **https://doplatometr.pl** *(niezależne narzędzie analityczne, niepowiązane z Allegro sp. z o.o.)*.

## Prywatność i weryfikacja bezpieczeństwa

- **Zero wysyłania plików CSV:** cały parser działa wyłącznie w pamięci Twojej przeglądarki (`app.js`, brak backendu, brak bazy danych).
- **Zero logowania i zero API/OAuth:** aplikacja nigdy nie prosi o hasło ani dostęp do konta Allegro.
- **Twarde nagłówki bezpieczeństwa (`_headers`):** Content-Security-Policy (`script-src 'self'; connect-src https://api.web3forms.com`) blokuje na poziomie przeglądarki wszelkie zewnętrzne skrypty śledzące oraz nieautoryzowane połączenia wychodzące.
- **Jak to sprawdzić samodzielnie?**
  1. Otwórz stronę i uruchom Narzędzia Deweloperskie (F12 → zakładka **Sieć / Network**).
  2. Możesz odłączyć internet przed wczytaniem pliku CSV — analiza i eksport zestawienia CSV nadal będą działać w 100%.
  3. Jedyne ewentualne żądanie sieciowe następuje dopiero wtedy, gdy dobrowolnie klikniesz przycisk w ankiecie opinii na dole raportu (wysyłany jest wyłącznie wybrany wariant odpowiedzi oraz opcjonalny adres e-mail, jeśli go wpiszesz — nigdy zawartość pliku CSV).

## Struktura repozytorium

- `index.html` — interfejs użytkownika (czysty HTML, bez zewnętrznych skryptów śledzących),
- `styles.css` — style CSS,
- `app.js` — pełny, nieobfuskowany kod parsera CSV i generatora zestawienia,
- `_headers` — nagłówki bezpieczeństwa (CSP, `X-Frame-Options`, `Referrer-Policy`) dla Cloudflare Pages,
- `404.html`, `robots.txt`, `og-image.png` — strona 404 i podgląd linku,
- `LICENSE` — warunki udostępniania kodu (Source-Available / All Rights Reserved).

## Zastrzeżenie

Narzędzie ma charakter poglądowy i nie stanowi porady księgowej ani prawnej. Przed złożeniem reklamacji do Allegro lub przewoźnika zawsze zweryfikuj wskazane pozycje z oficjalną fakturą / zestawieniem w Allegro Sales Center.

## Licencja (Source-Available)

Copyright (c) 2026 Marcin Urban. **All Rights Reserved.**

Kod źródłowy jest udostępniany publicznie wyłącznie w celu weryfikacji bezpieczeństwa i prywatności (potwierdzenia, że plik CSV użytkownika jest przetwarzany lokalnie w przeglądarce). Kopiowanie, modyfikowanie, dalsze rozpowszechnianie oraz komercyjne wykorzystywanie całości lub fragmentów kodu bez pisemnej zgody autora jest zabronione — szczegóły w pliku [LICENSE](LICENSE).

## Kontakt

Pytania, zgłoszenia nowych nazw opłat w CSV (przez wbudowaną diagnostykę bez kwot) lub sprawy związane z narzędziem: **kontakt@doplatometr.pl**.
