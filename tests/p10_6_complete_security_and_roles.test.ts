import test, { describe, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { assertDevLabIsolation } from "../lib/qa/devLabGuard.ts";

const DEV_LAB_SUPABASE_URL = "http://127.0.0.1:54321";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
const APP_URL = "http://127.0.0.1:3045";

assertDevLabIsolation(DEV_LAB_SUPABASE_URL);

const PARENT_A_ID = "11111111-1111-4111-a111-000000000001";
const PLAYER_A1_ID = "a0000001-0000-4000-a000-000000000001";
const PLAYER_A2_ID = "a0000003-0000-4000-a000-000000000003";
const PLAYER_B1_ID = "b0000002-0000-4000-b000-000000000010";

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

describe("DELTA ELITE 5.0 — P10.6 COMPLETE ROLE MATRIX, PRIVACY & API SECURITY", () => {
  let parentAToken = "";
  let parentBToken = "";
  let coachAToken = "";
  let coachBToken = "";
  let adminToken = "";
  let unassignedToken = "";

  before(async () => {
    [parentAToken, parentBToken, coachAToken, coachBToken, adminToken, unassignedToken] = await Promise.all([
      login("parent_a@deltalab.local", "Password123!"),
      login("parent_b@deltalab.local", "Password123!"),
      login("coach_a@deltalab.local", "Password123!"),
      login("coach_b@deltalab.local", "Password123!"),
      login("admin_qa@deltalab.local", "Password123!"),
      login("player_qa@deltalab.local", "Password123!")
    ]);
  });

  test("B1. Anonim: prywatne trasy (/dashboard, /collection, /admin) przekierowują do /login, a prywatne API zwracają 401", async () => {
    for (const route of ["/dashboard", "/collection", "/admin"]) {
      const res = await fetch(`${APP_URL}${route}`, { redirect: "manual" });
      assert.ok(res.status === 307 || res.status === 302, `${route} must redirect anon (got ${res.status})`);
      assert.match(res.headers.get("location") || "", /\/login/, `${route} must redirect to /login`);
    }

    for (const api of [
      `/api/career/${PLAYER_A1_ID}`,
      "/api/cards/collection",
      `/api/player-photo/${PLAYER_A1_ID}`
    ]) {
      const res = await fetch(`${APP_URL}${api}`);
      assert.equal(res.status, 401, `Anon on ${api} must return 401`);
    }
  });

  test("B2. Nieważny / sfałszowany token Bearer -> 401 Unauthorized (fail-closed)", async () => {
    const fakeToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMTExMTExMS0xMTExLTQxMTEtYTExMS0wMDAwMDAwMDAwMDEifQ.invalid";
    for (const api of [`/api/career/${PLAYER_A1_ID}`, "/api/cards/collection", `/api/player-photo/${PLAYER_A1_ID}`]) {
      const res = await fetch(`${APP_URL}${api}`, { headers: { Authorization: `Bearer ${fakeToken}` } });
      assert.equal(res.status, 401, `Invalid Bearer on ${api} must return 401`);
    }
  });

  test("B3. Macierz ról: Parent A (2 dzieci), Parent B (1 dziecko), Unassigned, Coach A/B, Admin", async () => {
    // Parent A -> własne dzieci A1, A2 (200), obce dziecko B1 (403)
    const paA1 = await fetch(`${APP_URL}/api/career/${PLAYER_A1_ID}`, { headers: { Authorization: `Bearer ${parentAToken}` } });
    const paA2 = await fetch(`${APP_URL}/api/career/${PLAYER_A2_ID}`, { headers: { Authorization: `Bearer ${parentAToken}` } });
    const paB1 = await fetch(`${APP_URL}/api/career/${PLAYER_B1_ID}`, { headers: { Authorization: `Bearer ${parentAToken}` } });
    assert.equal(paA1.status, 200);
    assert.equal(paA2.status, 200);
    assert.equal(paB1.status, 403);

    // Parent B -> własne dziecko B1 (200), obce dziecko A1 (403)
    const pbB1 = await fetch(`${APP_URL}/api/career/${PLAYER_B1_ID}`, { headers: { Authorization: `Bearer ${parentBToken}` } });
    const pbA1 = await fetch(`${APP_URL}/api/career/${PLAYER_A1_ID}`, { headers: { Authorization: `Bearer ${parentBToken}` } });
    assert.equal(pbB1.status, 200);
    assert.equal(pbA1.status, 403);

    // Unassigned user -> 403 na dziecko A1 i 403 na zdjęcie A1
    const unCareer = await fetch(`${APP_URL}/api/career/${PLAYER_A1_ID}`, { headers: { Authorization: `Bearer ${unassignedToken}` } });
    const unPhoto = await fetch(`${APP_URL}/api/player-photo/${PLAYER_A1_ID}`, { headers: { Authorization: `Bearer ${unassignedToken}` } });
    assert.equal(unCareer.status, 403);
    assert.equal(unPhoto.status, 403);

    // Coach A -> Career A1 (200), ale Photo Privacy Gate bez powiązania w parent_players -> 403
    const caCareer = await fetch(`${APP_URL}/api/career/${PLAYER_A1_ID}`, { headers: { Authorization: `Bearer ${coachAToken}` } });
    const caPhoto = await fetch(`${APP_URL}/api/player-photo/${PLAYER_B1_ID}`, { headers: { Authorization: `Bearer ${coachAToken}` } });
    assert.equal(caCareer.status, 200);
    assert.equal(caPhoto.status, 403, "Coach bez powiązania w parent_players nie ma dostępu do zdjęć dzieci");

    // Admin -> klubowy dostęp do Career i Photo (200)
    const adCareer = await fetch(`${APP_URL}/api/career/${PLAYER_B1_ID}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const adPhoto = await fetch(`${APP_URL}/api/player-photo/${PLAYER_B1_ID}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(adCareer.status, 200);
    assert.equal(adPhoto.status, 200);
  });

  test("B4. Błędne identyfikatory UUID -> brak 500 Internal Server Error", async () => {
    const res = await fetch(`${APP_URL}/api/matches/attendance`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ matchId: "invalid-uuid", playerId: PLAYER_A1_ID, status: "yes" })
    });
    assert.equal(res.status, 400);
  });

  test("C1. Child Data Privacy: strona publiczna (/) nie zawiera żadnych nazwisk dzieci ani danych prywatnych", async () => {
    const res = await fetch(`${APP_URL}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    for (const forbidden of ["Kacper Fikcyjny", "Antoni Fikcyjny", "Jakub Syntetyczny", "parent_players", "photo_path", "PESEL", "match_attendance"]) {
      assert.equal(html.includes(forbidden), false, `Public landing HTML must NOT contain ${forbidden}`);
    }
  });

  test("E1. Collection Idempotency: ten sam klucz użyty przez innego użytkownika (Parent B) nie ujawnia paczki/kart Parenta A", async () => {
    const packId = crypto.randomUUID();
    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_unopened_packs`, {
      method: "POST",
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id: packId, user_id: PARENT_A_ID, pack_type_id: "standard_pack", is_opened: false })
    });

    const sharedKey = `cross-user-idem-${crypto.randomUUID()}`;
    const resA = await fetch(`${APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json", "Idempotency-Key": sharedKey },
      body: JSON.stringify({ user_unopened_pack_id: packId, pack_type_id: "standard_pack", idempotency_key: sharedKey })
    });
    assert.equal(resA.status, 200);

    // Parent B próbuje użyć tego samego Idempotency-Key
    const resB = await fetch(`${APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentBToken}`, "Content-Type": "application/json", "Idempotency-Key": sharedKey },
      body: JSON.stringify({ user_unopened_pack_id: packId, pack_type_id: "standard_pack", idempotency_key: sharedKey })
    });
    assert.ok(resB.status >= 400 && resB.status < 500, `Parent B with Parent A's key must be rejected (got ${resB.status})`);
  });

  test("E2. Collection Idempotency: ten sam klucz użyty przez tego samego użytkownika z innym payloadem (legend_pack) nie przyznaje legend_pack", async () => {
    const packId = crypto.randomUUID();
    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/user_unopened_packs`, {
      method: "POST",
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id: packId, user_id: PARENT_A_ID, pack_type_id: "standard_pack", is_opened: false })
    });

    const key = `payload-swap-${crypto.randomUUID()}`;
    const r1 = await fetch(`${APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify({ user_unopened_pack_id: packId, pack_type_id: "standard_pack", idempotency_key: key })
    });
    const d1 = await r1.json();
    assert.equal(r1.status, 200);

    // Ponowienie z tym samym kluczem ale zmienionym pack_type_id na legend_pack
    const r2 = await fetch(`${APP_URL}/api/cards/open-pack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${parentAToken}`, "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify({ user_unopened_pack_id: packId, pack_type_id: "legend_pack", idempotency_key: key })
    });
    const d2 = await r2.json();
    assert.equal(r2.status, 200);
    assert.deepEqual(d2.cards.map((c: any) => c.id), d1.cards.map((c: any) => c.id), "Zmiana payloadu z tym samym kluczem nie może przyznać legend_pack");
  });

  test("G1. Production Isolation: /qa/accounts i /qa/career-engine blokują produkcję (notFound) i assertDevLabIsolation odrzuca nie-lokalne URL", () => {
    assert.throws(() => assertDevLabIsolation("https://prod-project.supabase.co"), /BLOKADA|DEV LAB|localhost/i);
    const qaAcc = fs.readFileSync(path.join(process.cwd(), "app/qa/accounts/page.tsx"), "utf8");
    const qaCar = fs.readFileSync(path.join(process.cwd(), "app/qa/career-engine/page.tsx"), "utf8");
    assert.match(qaAcc, /if \(isVercel \|\| \(isProd && !isDevLab\)\)\s*\{\s*notFound\(\)/);
    assert.match(qaCar, /if \(isVercel \|\| \(isProd && !isDevLab\)\)\s*\{\s*notFound\(\)/);
  });
});
