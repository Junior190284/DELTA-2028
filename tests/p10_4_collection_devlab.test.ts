import test, { describe, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { assertDevLabIsolation } from "../lib/qa/devLabGuard.ts";

const DEV_LAB_SUPABASE_URL = "http://127.0.0.1:54321";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
const DEV_LAB_APP_URL = "http://127.0.0.1:3045";

assertDevLabIsolation(DEV_LAB_SUPABASE_URL);

const PARENT_A_ID = "11111111-1111-4111-a111-000000000001";
const PLAYER_A1_ID = "a0000001-0000-4000-a000-000000000001";

async function login(email: string, password: string): Promise<string> {
  const res = await fetch(`${DEV_LAB_SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: ANON_KEY },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) throw new Error(`Login failed for ${email}: ${res.status}`);
  const data = await res.json();
  return data.access_token;
}

describe("DELTA ELITE 5.0 — P10.4 COLLECTION & PACK OPENING DEV LAB SUITE (15 SCENARIOS)", () => {
  let parentAToken = "";
  let parentBToken = "";
  let testPackId1 = "";
  let testPackId2 = "";

  before(async () => {
    parentAToken = await login("parent_a@deltalab.local", "Password123!");
    parentBToken = await login("parent_b@deltalab.local", "Password123!");

    // Upewnij się, że istnieją definicje kart i paczek w lokalnym Dev Lab
    const cardsCheck = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/card_definitions?select=id&limit=1`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` }
    });
    const existingCards = await cardsCheck.json();
    if (!Array.isArray(existingCards) || existingCards.length === 0) {
      await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/card_definitions`, {
        method: "POST",
        headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([
          { id: "c1000001-0000-4000-a000-000000000001", player_id: PLAYER_A1_ID, title: "Kacper Fikcyjny", rarity: "common", overall_rating: 75, card_number: 1, is_active: true },
          { id: "c1000002-0000-4000-a000-000000000002", player_id: PLAYER_A1_ID, title: "Kacper Rare", rarity: "rare", overall_rating: 80, card_number: 2, is_active: true },
          { id: "c1000003-0000-4000-a000-000000000003", player_id: PLAYER_A1_ID, title: "Kacper Inferno", rarity: "inferno", overall_rating: 88, card_number: 3, is_active: true }
        ])
      });
    }

    // Ustaw 250 DP dla Parent A i 0 DP dla Parent B
    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_delta_points`, {
      method: "POST",
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify([
        { user_id: PARENT_A_ID, points_balance: 250 },
        { user_id: "22222222-2222-4222-b222-000000000002", points_balance: 0 }
      ])
    });

    // Dodaj 2 nieotwarte paczki dla Parent A do testów atomowych
    testPackId1 = crypto.randomUUID();
    testPackId2 = crypto.randomUUID();
    const packInsertRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_unopened_packs`, {
      method: "POST",
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        { id: testPackId1, user_id: PARENT_A_ID, pack_type_id: "standard_pack", is_opened: false },
        { id: testPackId2, user_id: PARENT_A_ID, pack_type_id: "standard_pack", is_opened: false }
      ])
    });
    assert.ok(packInsertRes.ok, `Pack insert failed: ${await packInsertRes.clone().text()}`);
  });

  test("1. Odczyt własnej kolekcji (Parent A -> 200 OK)", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/cards/collection`, {
      headers: { Authorization: `Bearer ${parentAToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.allCards) && data.allCards.length > 0);
    assert.ok(Array.isArray(data.userCards));
    assert.ok(typeof data.deltaPoints === "number");
  });

  test("2. Odmowa odczytu cudzej kolekcji (RLS izoluje user_cards i user_delta_points między Parent A i Parent B)", async () => {
    const resB = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_delta_points?user_id=eq.${PARENT_A_ID}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentBToken}` }
    });
    const rowsB = await resB.json();
    assert.equal(rowsB.length, 0, "Parent B nie może odczytać salda DP Parenta A przez RLS");
  });

  test("3. Brak sesji -> 401 Unauthorized dla collection, open-pack i buy-pack", async () => {
    const [r1, r2, r3] = await Promise.all([
      fetch(`${DEV_LAB_APP_URL}/api/cards/collection`),
      fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, { method: "POST", body: "{}" }),
      fetch(`${DEV_LAB_APP_URL}/api/cards/buy-pack`, { method: "POST", body: "{}" })
    ]);
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
    assert.equal(r3.status, 401);
  });

  test("4 & 15. Otwieranie dostępnej paczki (200) i brak wpływu na Sports XP", async () => {
    const xpBeforeRes = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_A1_ID}?playerId=${PLAYER_A1_ID}`, {
      headers: { Authorization: `Bearer ${parentAToken}` }
    });
    const xpBefore = (await xpBeforeRes.json()).overview?.progression?.totalSportsXp;

    const idemKey = `qa-open-${crypto.randomUUID()}`;
    const openRes = await fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${parentAToken}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idemKey
      },
      body: JSON.stringify({
        user_unopened_pack_id: testPackId1,
        pack_type_id: "standard_pack",
        idempotency_key: idemKey
      })
    });
    assert.equal(openRes.status, 200, "Paczka powinna otworzyć się pomyślnie");
    const openData = await openRes.json();
    assert.ok(Array.isArray(openData.cards) && openData.cards.length > 0, "Zwraca przyznane karty");

    const xpAfterRes = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_A1_ID}?playerId=${PLAYER_A1_ID}`, {
      headers: { Authorization: `Bearer ${parentAToken}` }
    });
    const xpAfter = (await xpAfterRes.json()).overview?.progression?.totalSportsXp;
    assert.equal(xpAfter, xpBefore, "Otwarcie paczki NIE MOŻE wpływać na Sports XP");
  });

  test("5. Brak prawa do paczki: Parent B próbuje otworzyć paczkę Parenta A -> odmowa 403/404", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentBToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ user_unopened_pack_id: testPackId2, pack_type_id: "standard_pack" })
    });
    assert.ok(res.status === 403 || res.status === 404, `Oczekiwano 403/404, otrzymano ${res.status}`);
  });

  test("6. Niewystarczające saldo DP: Parent B (0 DP) próbuje kupić paczkę -> odrzucenie", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/cards/buy-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentBToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pack_type_id: "standard_pack", idempotency_key: `qa-buy-zero-${crypto.randomUUID()}` })
    });
    assert.ok(res.status >= 400 && res.status < 500, `Oczekiwano błędu klienta 4xx, otrzymano ${res.status}`);
  });

  test("7. Podwójne kliknięcie z nowym kluczem na już otwartą paczkę -> brak ponownego przyznania nagrody (409 lub idempotentny replay)", async () => {
    const beforeCardsRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_cards?select=id&user_id=eq.${PARENT_A_ID}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentAToken}` }
    });
    const beforeCount = (await beforeCardsRes.json()).length;

    const res = await fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        user_unopened_pack_id: testPackId1,
        pack_type_id: "standard_pack",
        idempotency_key: `qa-reopen-${crypto.randomUUID()}`
      })
    });
    assert.ok(res.status === 409 || res.status === 200, `Oczekiwano 409 lub idempotentny replay 200, otrzymano ${res.status}`);

    const afterCardsRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_cards?select=id&user_id=eq.${PARENT_A_ID}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentAToken}` }
    });
    const afterCount = (await afterCardsRes.json()).length;
    assert.equal(afterCount, beforeCount, "Podwójne otwarcie NIE MOŻE dopisać nowych kart do user_cards");
  });

  test("8. Dwa równoległe żądania na tę samą paczkę (testPackId2) -> atomowa ochrona przed duplikacją", async () => {
    const k1 = `qa-par-1-${crypto.randomUUID()}`;
    const k2 = `qa-par-2-${crypto.randomUUID()}`;
    const [r1, r2] = await Promise.all([
      fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
        method: "POST",
        headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ user_unopened_pack_id: testPackId2, pack_type_id: "standard_pack", idempotency_key: k1 })
      }),
      fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
        method: "POST",
        headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ user_unopened_pack_id: testPackId2, pack_type_id: "standard_pack", idempotency_key: k2 })
      })
    ]);
    const statuses = [r1.status, r2.status].sort();
    assert.equal(statuses[0], 200, "Jedno równoległe żądanie wygrywa (200)");
    assert.equal(statuses[1], 409, "Drugie równoległe żądanie dostaje 409 ALREADY_OPENED");
  });

  test("9. Powtórzenie zapytania po timeout z tym samym Idempotency-Key -> idempotentny zwrot wyniku", async () => {
    const packId = crypto.randomUUID();
    const pack3Res = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_unopened_packs`, {
      method: "POST",
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id: packId, user_id: PARENT_A_ID, pack_type_id: "standard_pack", is_opened: false })
    });
    assert.ok(pack3Res.ok, `Pack3 insert failed: ${await pack3Res.clone().text()}`);

    const sameKey = `qa-retry-${crypto.randomUUID()}`;
    const r1 = await fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ user_unopened_pack_id: packId, pack_type_id: "standard_pack", idempotency_key: sameKey })
    });
    const d1 = await r1.json();

    const r2 = await fetch(`${DEV_LAB_APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ user_unopened_pack_id: packId, pack_type_id: "standard_pack", idempotency_key: sameKey })
    });
    const d2 = await r2.json();

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.deepEqual(d2.cards.map((c: any) => c.id), d1.cards.map((c: any) => c.id), "Powtórzenie z tym samym kluczem zwraca identyczne karty");
  });

  test("10 & 11. Walkout UI: statyczny fallback na błąd wideo oraz przycisk Pomiń animację (zero ponownej transakcji)", () => {
    const ui = fs.readFileSync(path.join(process.cwd(), "components/collection/DeltaEliteCollectionExperience.tsx"), "utf8");
    assert.match(ui, /poster=\{getWalkoutPoster/);
    assert.match(ui, /preload="metadata"/);
    assert.match(ui, /onError=\{\(\) => setWalkoutVideoError\(true\)\}/);
    assert.match(ui, /Pomiń animację/);
    assert.match(ui, /e5-walkout-fallback-card/);
  });

  test("12, 13 & 14. Zgodność albumu i salda DP z bazą po odświeżeniu oraz brak kontrolek +100 DP w produkcji", async () => {
    const [apiRes, dbCardsRes, dbDpRes] = await Promise.all([
      fetch(`${DEV_LAB_APP_URL}/api/cards/collection`, { headers: { Authorization: `Bearer ${parentAToken}` } }),
      fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_cards?select=id&user_id=eq.${PARENT_A_ID}`, {
        headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentAToken}` }
      }),
      fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_delta_points?select=points_balance&user_id=eq.${PARENT_A_ID}`, {
        headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentAToken}` }
      })
    ]);

    const apiData = await apiRes.json();
    const dbCards = await dbCardsRes.json();
    const dbDp = await dbDpRes.json();

    assert.equal(apiData.userCards.length, dbCards.length, "Liczba kart w API zgodna z PostgreSQL");
    assert.equal(apiData.deltaPoints, dbDp[0]?.points_balance ?? 0, "Saldo DP w API zgodne z PostgreSQL");

    const liveComp = fs.readFileSync(path.join(process.cwd(), "components/collection/DeltaEliteCollectionLive.tsx"), "utf8");
    assert.doesNotMatch(liveComp, /\+100 DP/, "Brak demonstracyjnych kontrolek +100 DP w komponencie produkcyjnym");
  });

  test("16. Idempotencja zakupu paczki (buy-pack): podwójne żądanie z tym samym Idempotency-Key pobiera DP tylko raz", async () => {
    const dpBeforeRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_delta_points?select=points_balance&user_id=eq.${PARENT_A_ID}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentAToken}` }
    });
    const dpBefore = (await dpBeforeRes.json())[0]?.points_balance ?? 0;
    assert.ok(dpBefore >= 100, `Parent A potrzebuje min. 100 DP (ma ${dpBefore})`);

    const buyKey = `qa-buy-idem-${crypto.randomUUID()}`;
    const b1 = await fetch(`${DEV_LAB_APP_URL}/api/cards/buy-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json", "Idempotency-Key": buyKey },
      body: JSON.stringify({ pack_type_id: "standard_pack", idempotency_key: buyKey })
    });
    const b2 = await fetch(`${DEV_LAB_APP_URL}/api/cards/buy-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json", "Idempotency-Key": buyKey },
      body: JSON.stringify({ pack_type_id: "standard_pack", idempotency_key: buyKey })
    });

    assert.equal(b1.status, 200);
    assert.equal(b2.status, 200);

    const dpAfterRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_delta_points?select=points_balance&user_id=eq.${PARENT_A_ID}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${parentAToken}` }
    });
    const dpAfter = (await dpAfterRes.json())[0]?.points_balance ?? 0;
    const { PACK_PRICES } = await import("../lib/economy/security.ts");
    assert.equal(dpBefore - dpAfter, PACK_PRICES.standard_pack, `Saldo DP może zostać obciążone wyłącznie raz (${PACK_PRICES.standard_pack} DP)`);
  });
});
