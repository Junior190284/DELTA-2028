# DELTA ELITE 5.0 — Design System

## Fundament

- Stadium Navy `#080F20`: canvas.
- Elite Blue `#14233D`: powierzchnie podniesione.
- Champions Gold `#D8B76C`: prestiż, aktywna nawigacja i najważniejsze CTA.
- Ice White `#F2F5FA`: tekst główny.
- Pitch Green `#35C98F`: trening i sukces.
- Inferno Red `#E54E50`: Inferno, live i błąd — nigdy zwykła dekoracja formularza.
- Legend Purple `#905BF4`: kolekcja i rzadkość.
- Electric Blue `#54B5F5`: Match Day, informacja i focus.

Źródłem prawdy są `styles/delta-tokens.css` i `lib/ui/tokens.ts`. Stare nazwy tokenów pozostają kompatybilne do czasu migracji modułów.

## Doświadczenia

| Experience | Akcent | Charakter |
|---|---|---|
| Club | Gold | prestiżowy, spokojny, stadionowy |
| Match | Electric Blue | transmisja, wynik, czas i wydarzenia |
| Training | Pitch Green | operacyjny, szybki, czytelny |
| Collection | Legend Purple | ekskluzywny album i rzadkości |
| Inferno | Red + Purple | kontrolowany gamingowy HUD |
| Parent/Coach | Gold + Blue | profesjonalny, bez zbędnych efektów |

Kontekst nadaje klasa `delta-experience-*` oraz `data-experience`. Moduły dziedziczą `--delta-experience-accent` i `--delta-experience-gradient`.

## Komponenty

- Istniejące: `DeltaButton`, `DeltaCard`, `DeltaBadge`, `DeltaSkeleton`, `DeltaEmptyState`, `DeltaSectionHeader`.
- ELITE 5.0: `DeltaExperienceSurface`, `DeltaStatTile`, `DeltaProgressRing`, `DeltaSegmentedTabs`, `DeltaStatusPanel`.
- Element interaktywny ma minimum 44 × 44 px, widoczny focus oraz etykietę dostępną dla czytnika ekranu.
- Karta nie powinna udawać przycisku; interaktywność wymaga obsługi klawiatury.

## Typografia i układ

- Tekst treści: minimum 14 px; zalecane 16 px.
- Metadane: minimum 11 px i umiarkowane `letter-spacing`.
- Maksymalna szerokość treści aplikacji: 1600 px.
- Skala odstępów bazuje na 4 px. Powierzchnie: 14–24 px radius zależnie od szerokości.
- Breakpointy referencyjne: 360, 430, 768, 1024, 1440 i 1920 px; 320 px pozostaje minimalną szerokością obsługiwaną.

## Motion

- Instant 100 ms, fast 160 ms, normal 240 ms, deliberate 420 ms.
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- `prefers-reduced-motion` zeruje animacje; wolne urządzenia mobilne nie renderują dekoracyjnej siatki.
- Animacje sukcesu muszą wynikać z potwierdzonego zdarzenia domenowego.

## Dostępność

- Focus: Electric Blue, 2 px plus 3 px offset.
- Status błędu używa `role=alert`; neutralny stan `role=status`.
- Progress ring eksponuje `aria-valuemin/max/now`.
- Shell ma skip-link do głównej treści.

