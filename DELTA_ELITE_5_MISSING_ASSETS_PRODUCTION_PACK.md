# DELTA ELITE 5.0 — MISSING ASSETS PRODUCTION PACK

Dokument zamówienia produkcyjnego dla brakujących zasobów graficznych i wideo etapu ELITE 5.0.
Zawiera wyłącznie zasoby brakujące (**MISSING**) lub wymagające zastąpienia zoptymalizowanymi wersjami (**NEEDS_OPTIMIZATION**).
Nie zamawia ponownie istniejących, sprawdzonych grafik (np. `gm-crest.webp`, pack cutouts czy WebP stadiony walkoutów).

---

## 1. Moduł: Public Landing & Dashboard

### 1.1. `public-hero-stadium.webp`
- **Ścieżka docelowa:** `/public/assets/elite/public-hero-stadium.webp`
- **Docelowy komponent:** `DeltaElitePublicLanding` / `DeltaCinematicDashboard`
- **Priorytet produkcyjny:** P0 (Krytyczny)
- **Format i limit:** WebP, ≤220 KB
- **Proporcje i rozdzielczość:** 16:9, 1920×1080 (wariant desktop)
- **Safe Zone:** Centralne 60% wolne od mocnych świateł pod oficjalne hasło i CTA; dolne 25% przyciemnione.
- **ChatGPT Image Prompt:**
  > Ultra-realistic, cinematic night football stadium photography. Atmospheric youth soccer arena illuminated by sharp stadium floodlights cutting through soft night mist and subtle ruby-crimson pyrotechnic smoke in far corners. Deep navy architectural structures, perfectly trimmed emerald pitch turf with visible mow stripes. Clean low-angle perspective from edge of the pitch looking towards empty grandstands under a dark twilight sky. Generous negative space in the center, zero human figures, no text, no brand logos, no watermarks. Hyper-detailed textures, premium European sports broadcast aesthetic, 8k quality, dramatic contrast.

### 1.2. `public-hero-stadium-mobile.webp`
- **Ścieżka docelowa:** `/public/assets/elite/public-hero-stadium-mobile.webp`
- **Docelowy komponent:** `DeltaElitePublicLanding` (mobile <600px)
- **Priorytet produkcyjny:** P0 (Krytyczny)
- **Format i limit:** WebP, ≤160 KB
- **Proporcje i rozdzielczość:** 4:5 lub 9:16, 1080×1350
- **Safe Zone:** Centralny pionowy pas 65% wolny pod herb klubowy i typografię; dolne 30% zaciemnione pod CTA.
- **ChatGPT Image Prompt:**
  > Vertical 4:5 composition of an empty European football stadium tunnel opening onto a floodlit night pitch. Atmospheric volumetric crimson and champagne gold rim lighting. Deep navy shadows in foreground tunnel walls, glistening damp pitch surface. Professional broadcast photography, moody, focused central composition with ample clear negative space for mobile UI overlay. No players, no coaches, no text, zero commercial branding.

---

## 2. Moduł: Match Day Center

### 2.1. `matchday-stadium-hero.webp`
- **Ścieżka docelowa:** `/public/assets/elite/matchday-stadium-hero.webp`
- **Docelowy komponent:** `DeltaEliteMatchExperience` (Cinematic Match Hero)
- **Priorytet produkcyjny:** P1 (Wysoki)
- **Format i limit:** WebP/AVIF, ≤280 KB
- **Proporcje i rozdzielczość:** 16:9, 2560×1440
- **Safe Zone:** Centralne 55% wolne na scoreboard i herby drużyn; góra 15% wolna pod kicker statusu.
- **ChatGPT Image Prompt:**
  > Dramatic wide-angle shot of a state-of-the-art football stadium ready for kick-off under powerful floodlights at blue hour. Subtle haze over the center circle, intense deep navy and graphite atmosphere, crisp white pitch chalk lines. Empty sidelines with team dugouts dimly lit in subdued amber. Clean negative space in the center field for score HUD placement. No players, no referees, no sponsors, broadcast camera view.

### 2.2. `matchday-stadium-mobile.webp`
- **Ścieżka docelowa:** `/public/assets/elite/matchday-stadium-mobile.webp`
- **Docelowy komponent:** `DeltaEliteMatchExperience` (Mobile)
- **Priorytet produkcyjny:** P1 (Wysoki)
- **Format i limit:** WebP, ≤180 KB
- **Proporcje i rozdzielczość:** 9:16, 1080×1920
- **Safe Zone:** Górne 40% pod meczowy scoreboard; środek na odliczanie do zbiórki; dół na nawigację.
- **ChatGPT Image Prompt:**
  > Vertical 9:16 perspective from behind the goal looking across the field into bright stadium floodlights. Deep midnight blue sky, soft ambient red mist, damp turf reflecting light beams. Clean architectural framing, minimal clutter, no people, completely neutral pitch markings.

---

## 3. Moduł: Training Center

### 3.1. `training-ground-hero.webp`
- **Ścieżka docelowa:** `/public/assets/elite/training-ground-hero.webp`
- **Docelowy komponent:** `DeltaEliteTrainingExperience` (Cinematic Training Hero)
- **Priorytet produkcyjny:** P1 (Wysoki)
- **Format i limit:** WebP/AVIF, ≤260 KB
- **Proporcje i rozdzielczość:** 16:9, 2560×1440
- **Safe Zone:** Środkowe 60% pod karty przygotowania i RSVP trenera.
- **ChatGPT Image Prompt:**
  > Elite European youth soccer training complex at dusk. Immaculate training pitch with tactical training cones and mini-goals positioned for training drills. Crisp side-mounted LED floodlights casting focused clean white beams across deep green grass. Distant academy pavilion with warm interior glow through glass windows. High-tech sports performance atmosphere, calm, disciplined, professional, empty of people, no logos.

### 3.2. `training-tactical-pitch.webp`
- **Ścieżka docelowa:** `/public/assets/elite/training-tactical-pitch.webp`
- **Docelowy komponent:** `DeltaEliteTrainingExperience` (Training Battle Board)
- **Priorytet produkcyjny:** P2 (Średni)
- **Format i limit:** WebP, ≤170 KB
- **Proporcje i rozdzielczość:** 16:10, 1920×1200
- **Safe Zone:** Cała powierzchnia boiska o wysokim kontraście do nakładania tokenów zawodników (3v3 / 4v4 / 5v5).
- **ChatGPT Image Prompt:**
  > Overhead top-down view of a professional football training pitch grid. Ultra-clean dark emerald turf with precision mow stripes and bright white tactical training grid lines dividing pitch into tactical training channels. Neutral lighting, clean vignette on borders, high contrast tactical board texture. Zero players, zero text.

---

## 4. Moduł: Player Passport & Locker Room

### 4.1. `player-locker-room-hero.webp`
- **Ścieżka docelowa:** `/public/assets/elite/player-locker-room-hero.webp`
- **Docelowy komponent:** `DeltaElitePlayerExperience` (Personal Locker Room)
- **Priorytet produkcyjny:** P1 (Wysoki)
- **Format i limit:** WebP/AVIF, ≤250 KB
- **Proporcje i rozdzielczość:** 16:9, 2560×1440
- **Safe Zone:** Centralny boks szafki pod prezentację karty zawodnika i statystyk kariery.
- **ChatGPT Image Prompt:**
  > Architectural interior shot of an ultra-luxurious private football locker room stall. Matte dark steel, brushed aluminum, and rich walnut timber. Warm recessed under-seat lighting and a focused spot beam illuminating an empty locker cubicle. Clean hanger with folded neutral crimson-and-black team kit. Prestigious sanctuary atmosphere, no brand logos, no text, editorial architectural photography.

---

## 5. Moduł: Walkout Cinematic & Pack Opening

### 5.1. `delta-legend-stadium-optimized.mp4`
- **Ścieżka docelowa:** `/public/media/walkouts/delta-legend-stadium-optimized.mp4`
- **Docelowy komponent:** `InfernoWalkoutReveal` / `DeltaEliteCollectionExperience`
- **Priorytet produkcyjny:** P0 (Krytyczny — zastąpienie 7.5MB pliku `v1`)
- **Format i limit:** H.264/MP4, bitrate ≤ 1800 kbps, ≤1.8 MB (czas trwania: 4.5s)
- **Proporcje i rozdzielczość:** 16:9, 1920×1080 (30 fps)
- **Google Flow Prompt:**
  > Smooth slow-motion camera dolly forward through football stadium player tunnel entering a brightly illuminated European arena at midnight. SIDELINE PYROTECHNICS emit golden spark showers and gentle vertical white smoke plumes. Camera pans down slightly to reveal pristine pitch turf reflecting stadium lights. Grand championship atmosphere. Seamless loop, ultra-smooth motion blur, crisp 1080p, 4.5 seconds duration.

---

## 6. Moduł: Fantasy League

### 6.1. `fantasy-tactical-pitch.webp`
- **Ścieżka docelowa:** `/public/assets/elite/fantasy-tactical-pitch.webp`
- **Docelowy komponent:** `DeltaEliteFantasyExperience` (Tactical Pitch)
- **Priorytet produkcyjny:** P1 (Wysoki)
- **Format i limit:** WebP, ≤180 KB
- **Proporcje i rozdzielczość:** 16:10, 1920×1200
- **Safe Zone:** 6 stref zawodników pierwszego składu (brak sztywnego podziału na pozycje, brak wymuszonego bramkarza) oraz strefa ławki.
- **ChatGPT Image Prompt:**
  > Overhead top-down stylized tactical soccer pitch board. Deep midnight navy turf with glowing emerald field lines, penalty boxes and center circle. Futuristic holographic tactical grid overlay with faint geometric markings. High contrast surface designed for digital squad builder cards. No players, no text, premium UI game board texture.
