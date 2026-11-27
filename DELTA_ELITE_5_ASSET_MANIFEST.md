# DELTA ELITE 5.0 — Asset Manifest

Istniejące autoryzowane stadiony, herby, karty oraz filmy walkout pozostają preferowanym źródłem. Nowe materiały nie mogą zawierać prawdziwych dzieci, cudzych znaków ani interfejsów kopiowanych z gier.

| Zasób | Użycie | Format i proporcje | Docelowo / limit | Prompt | Ścieżka |
|---|---|---|---|---|---|
| Stadium dusk | dashboard, Match Day | AVIF/WebP 16:9 | 2560×1440, ≤350 KB | Cinematic empty youth football stadium at blue hour, navy architecture, subtle gold floodlights, clean central pitch, no people, no logos, premium sports broadcast, generous negative space | `public/assets/elite/stadium-dusk.avif` |
| Stadium mobile | mobile hero | AVIF/WebP 4:5 | 1080×1350, ≤220 KB | Vertical empty football stadium tunnel opening onto pitch, navy shadows, restrained gold light, no text, no people, premium editorial lighting | `public/assets/elite/stadium-mobile.avif` |
| Training pitch | Training Center | AVIF/WebP 16:9 | 1920×1080, ≤280 KB | Modern football training pitch from elevated sideline, emerald turf markings, cool navy evening, no players, operational sports analytics mood | `public/assets/elite/training-pitch.avif` |
| Collection room | Collection | AVIF/WebP 16:9 | 1920×1080, ≤300 KB | Luxury digital football card archive room, navy glass cabinets, soft violet and gold rim light, no branded cards, no text | `public/assets/elite/collection-room.avif` |
| Trophy room | Road to Glory | AVIF/WebP 16:9 | 1920×1080, ≤300 KB | Elegant academy trophy corridor, dark navy stone, warm gold display lighting, empty plinths, no logos, aspirational | `public/assets/elite/trophy-room.avif` |
| Tactical center | Coach | AVIF/WebP 16:9 | 1920×1080, ≤260 KB | Professional football analysis room, abstract tactical board and pitch lines, calm navy palette, no people, no readable data | `public/assets/elite/tactical-center.avif` |
| Inferno chamber | Inferno World | AVIF/WebP 16:9 | 1920×1080, ≤320 KB | Original futuristic underground football arena, controlled red and violet light, subtle ember particles, no lava wall, no text, no logos | `public/assets/elite/inferno-chamber.avif` |
| Event texture | overlays | transparent WebP 2:1 | 1600×800, ≤90 KB | Abstract premium sports broadcast texture, fine diagonal pitch lines, subtle grain, transparent background, no text | `public/assets/elite/event-texture.webp` |
| Reward glow | real reward events | transparent WebP 1:1 | 1024×1024, ≤110 KB | Radial gold and ice-blue light rays with sparse particles, transparent center and background, restrained premium VFX | `public/assets/elite/reward-glow.webp` |

## Budżet i ładowanie

- Żaden nowy film nie jest preloadowany globalnie.
- Hero otrzymuje tylko jeden wariant dopasowany do breakpointu.
- Walkouty pozostają ładowane na żądanie; statyczna karta jest obowiązkowym fallbackiem.
- Przed dodaniem zasobu sprawdzić duplikację; obecne największe pliki walkout mają kilka MB.

