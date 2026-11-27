# DELTA ELITE 5.0 — Premium Motion System (DELTA-052/P9)

## 1. Filozofia Ruchu ELITE 5.0

System animacji i mikro-interakcji DELTA ELITE 5.0 został zaprojektowany z myślą o profesjonalnym, telewizyjnym doświadczeniu sportowym (*Broadcast Premium Experience*):
- **Celowość:** Animacja służy wyłącznie potwierdzeniu stanu aplikacji, płynności przejścia lub nagrodzeniu wysiłku młodego sportowca (XP, odznaki, otwarcie paczki).
- **Wydajność (Zero Layout Thrashing):** Wszystkie animacje operują wyłącznie na właściwościach kompozytora GPU (`transform` i `opacity`), co eliminuje przeliczanie układu strony (reflow / layout).
- **Dostępność i Szacunek dla Użytkownika:** Bezwzględna obsługa zapytania `prefers-reduced-motion: reduce`, redukująca czas trwania animacji do zera.
- **Brak Sztucznych Blokad:** Żadna animacja nie opóźnia wykonania akcji użytkownika ani logiki biznesowej (np. losowanie karty w paczce następuje natychmiast, niezależnie od odtwarzania wideo).

---

## 2. Tokeny Czasowe i Krzywe Przejścia

Zdefiniowane w `styles/delta-motion.css`:

| Token | Wartość | Zastosowanie |
|---|---|---|
| `--e5-motion-instant` | `100ms` | Natychmiastowy feedback dotykowy / wciśnięcie przycisku (`active`) |
| `--e5-motion-fast` | `180ms` | Hover, podświetlenie elementów listy, zamknięcie tooltipa |
| `--e5-motion-normal` | `260ms` | Przejścia zakładek, wejście kart sekcji, rozsunięcie akordeonu |
| `--e5-motion-slow` | `420ms` | Paski postępu XP, napełnianie pierścieni rozwoju, modale |
| `--e5-motion-cinematic` | `650ms` | Przejścia hero, wejście legendarnych kart, odkrycie walkoutu |

### Krzywe Easing:
- **`--e5-ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`):** Gwałtowny start z naturalnym, wyhamowującym lądowaniem — stosowany do wejścia sekcji i modalów.
- **`--e5-ease-spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`):** Lekkie sprężyste odbicie — stosowane przy odblokowaniu odznak i osiągnięć.
- **`--e5-ease-in-out-smooth` (`cubic-bezier(0.4, 0, 0.2, 1)`):** Symetryczne, łagodne przejście dla subtelnych pętli oświetlenia.

---

## 3. Kluczowe Animacje i Komponenty

1. **Karty Kolekcjonerskie (`.e5-holo-card`):**
   - Subtelne uniesienie (`translateY(-4px)`) wyłącznie na urządzeniach ze wskaźnikiem precyzyjnym (`@media (hover: hover) and (pointer: fine)`).
   - Dynamiczny metaliczny refleks światła (`@keyframes e5-card-shimmer`) dopasowany do rzadkości (Gold / Matchday / Inferno / Legend).
   - Brak wymogu interakcji hover na ekranach dotykowych smartfonów.
2. **Paski Progresji i Pierścienie XP (`.e5-progress-animated`):**
   - Animacja skali `scaleX()` z punktem zakotwiczenia `transform-origin: left`.
   - Czas trwania `420ms` z płynnym wyhamowaniem.
3. **Odznaki Osiągnięć (`.e5-motion-pop`):**
   - Sprężyste powiększenie do 104% i powrót do 100% z rozświetleniem obwódki.
4. **Cinematic Walkout Reveal:**
   - Natychmiastowy dostęp do przycisku *„Pomiń animację”*.
   - Statyczny fallback graficzny (`.webp`) w przypadku błędu lub opóźnienia strumienia wideo.
