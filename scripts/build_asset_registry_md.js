const fs = require('fs');
const registry = JSON.parse(fs.readFileSync('DELTA_ELITE_5_ASSET_REGISTRY.json', 'utf8'));

let counts = { READY: 0, NEEDS_OPTIMIZATION: 0, MISSING: 0, PLACEHOLDER: 0, DUPLICATE: 0, UNUSED: 0, NEEDS_REVIEW: 0 };
registry.forEach(r => { counts[r.status] = (counts[r.status] || 0) + 1; });

let lines = [];
lines.push('# DELTA ELITE 5.0 — MASTER ASSET REGISTRY');
lines.push('');
lines.push('Audyt wykonany na etapie P9 (Motion, Graphics & Cinematic Experience).');
lines.push('Rejestr obejmuje 100% zidentyfikowanych zasobów multimedialnych w projekcie (wideo, grafiki, paczki, herby, karty, tła) oraz docelowe zasoby manifestu.');
lines.push('');
lines.push('## Podsumowanie Statusów');
lines.push('');
lines.push('| Status | Liczba zasobów | Opis i zalecenie |');
lines.push('|---|---|---|');
lines.push('| **READY** | ' + (counts.READY || 0) + ' | Zoptymalizowane pliki gotowe do użycia produkcyjnego (np. WebP stadiony, pack cutouts, herb gm-crest) |');
lines.push('| **NEEDS_OPTIMIZATION** | ' + (counts.NEEDS_OPTIMIZATION || 0) + ' | Pliki o zbyt dużej wadze (>1MB PNG/wideo), wymagające konwersji do WebP/AVIF lub kompresji wideo |');
lines.push('| **MISSING** | ' + (counts.MISSING || 0) + ' | Planowane assety ze specyfikacji ELITE 5.0 (obsługiwane bezpiecznym fallbackiem) |');
lines.push('| **PLACEHOLDER** | ' + (counts.PLACEHOLDER || 0) + ' | Tymczasowe placeholdery używane w widokach testowych |');
lines.push('| **DUPLICATE** | ' + (counts.DUPLICATE || 0) + ' | Nadmiarowe lub powtarzające się klipy wideo w katalogu walkoutów |');
lines.push('');
lines.push('## Szczegółowy Rejestr Zasobów');
lines.push('');
lines.push('| Identyfikator | Plik | Moduł | Format | Rozmiar | Limit | Status | Fallback / Bezpieczeństwo |');
lines.push('|---|---|---|---|---|---|---|---|');

for (const r of registry) {
  lines.push(`| \`${r.id}\` | \`${r.fileName}\` | ${r.module} | ${r.format} | ${r.actualSizeKb} KB | ${r.targetLimit} | **${r.status}** | ${r.fallback} |`);
}

lines.push('');
lines.push('## Zasady Centralnego Systemu Zasobów (ETAP B)');
lines.push('');
lines.push('1. **Zero 404:** Wszystkie odwołania do grafik w komponentach ELITE 5.0 przechodzą przez `lib/assets/deltaAssets.ts` z natychmiastowym statycznym fallbackiem.');
lines.push('2. **Warianty Responsive:** Komponenty dynamicznie serwują kadr 16:9 dla desktopu oraz 9:16 / 4:5 dla urządzeń mobilnych.');
lines.push('3. **Selektywny Preload:** Żaden plik wideo ani ciężka grafika nie są ładowane globalnie w dashboardzie.');
lines.push('');

fs.writeFileSync('DELTA_ELITE_5_MASTER_ASSET_REGISTRY.md', lines.join('\n'), 'utf8');
console.log('Saved DELTA_ELITE_5_MASTER_ASSET_REGISTRY.md');
