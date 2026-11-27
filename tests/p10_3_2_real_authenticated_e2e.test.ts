import test, { describe, before } from "node:test";
import assert from "node:assert/strict";
import { assertDevLabIsolation } from "../lib/qa/devLabGuard.ts";

const DEV_LAB_SUPABASE_URL = "http://127.0.0.1:54321";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
const DEV_LAB_APP_URL = "http://127.0.0.1:3045";
const TEST_MATCH_ID = "c0000001-0000-4000-a000-000000000001";

assertDevLabIsolation(DEV_LAB_SUPABASE_URL);

describe("DELTA ELITE 5.0 — P10.3.2 REAL AUTHENTICATED E2E & RLS MATRIX", () => {
  let parentAToken = "";
  let parentBToken = "";
  let coachAToken = "";
  let coachBToken = "";
  let adminToken = "";
  let unassignedUserToken = "";

  const PLAYER_A1_ID = "a0000001-0000-4000-a000-000000000001"; // Kacper Fikcyjny (Parent A)
  const PLAYER_A2_ID = "a0000003-0000-4000-a000-000000000003"; // Antoni Fikcyjny (Parent A)
  const PLAYER_B1_ID = "b0000002-0000-4000-b000-000000000010"; // Jakub Syntetyczny (Parent B)

  async function login(email: string, password: string) {
    const res = await fetch(`${DEV_LAB_SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": ANON_KEY
      },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Login failed for ${email}: ${res.status} ${err}`);
    }
    const data = await res.json();
    return data.access_token as string;
  }

  before(async () => {
    parentAToken = await login("parent_a@deltalab.local", "Password123!");
    parentBToken = await login("parent_b@deltalab.local", "Password123!");
    coachAToken = await login("coach_a@deltalab.local", "Password123!");
    coachBToken = await login("coach_b@deltalab.local", "Password123!");
    adminToken = await login("admin_qa@deltalab.local", "Password123!");
    unassignedUserToken = await login("player_qa@deltalab.local", "Password123!");

    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/matches`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates"
      },
      body: JSON.stringify({
        id: TEST_MATCH_ID,
        round_no: 1,
        match_date: "2026-11-20",
        match_time: "10:00",
        venue: "Boisko Glówne DELTA",
        home_team: "DELTA Warszawa",
        away_team: "Rywal FC",
        status: "played"
      })
    });
  });

  test("1. Autoryzacja i pozyskanie tokenów JWT dla wszystkich ról syntetycznych", () => {
    assert.ok(parentAToken, "Parent A token exists");
    assert.ok(parentBToken, "Parent B token exists");
    assert.ok(coachAToken, "Coach A token exists");
    assert.ok(coachBToken, "Coach B token exists");
    assert.ok(adminToken, "Admin token exists");
    assert.ok(unassignedUserToken, "Unassigned user token exists");
  });

  test("2. Career API: Parent A odczytuje własnego zawodnika (HTTP 200 / isReady)", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_A1_ID}?playerId=${PLAYER_A1_ID}`, {
      headers: { "Authorization": `Bearer ${parentAToken}` }
    });
    assert.equal(res.status, 200, "Parent A ma uprawnienia do własnego dziecka");
    const vm = await res.json();
    assert.equal(vm.availability?.isReady, true);
    assert.equal(vm.playerIdentity?.playerId, PLAYER_A1_ID);
    assert.equal(vm.playerIdentity?.displayName, "Kacper Fikcyjny");
  });

  test("3. Career API — IDOR Block: Parent A próbuje odczytać dziecko Parenta B (HTTP 403 / restricted)", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_B1_ID}?playerId=${PLAYER_B1_ID}`, {
      headers: { "Authorization": `Bearer ${parentAToken}` }
    });
    assert.equal(res.status, 403, "Parent A nie ma uprawnień do dziecka Parenta B");
    const vm = await res.json();
    assert.equal(vm.availability?.isRestricted, true);
    assert.match(vm.availability?.restrictedReason || "", /Brak uprawnień/);
  });

  test("4. Career API — Przełączenie aktywnego zawodnika w profilu Parent A (Player A1 -> Player A2)", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_A2_ID}?playerId=${PLAYER_A2_ID}`, {
      headers: { "Authorization": `Bearer ${parentAToken}` }
    });
    assert.equal(res.status, 200, "Parent A ma uprawnienia do drugiego dziecka");
    const vm = await res.json();
    assert.equal(vm.availability?.isRestricted, false, "Brak ograniczenia IDOR");
    assert.ok(vm.availability?.isReady || vm.availability?.isEmpty, "Profil drugiego dziecka załadowany");
    assert.equal(vm.playerIdentity?.playerId, PLAYER_A2_ID);
    assert.equal(vm.playerIdentity?.displayName, "Antoni Fikcyjny");
  });

  test("5. Career API: Użytkownik bez przypisanego zawodnika otrzymuje 403 restricted", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_A1_ID}?playerId=${PLAYER_A1_ID}`, {
      headers: { "Authorization": `Bearer ${unassignedUserToken}` }
    });
    assert.equal(res.status, 403);
    const vm = await res.json();
    assert.equal(vm.availability?.isRestricted, true);
  });

  test("6. Career API: Użytkownik anonimowy otrzymuje 401 Unauthorized", async () => {
    const res = await fetch(`${DEV_LAB_APP_URL}/api/career/${PLAYER_A1_ID}`);
    assert.equal(res.status, 401);
  });

  test("7. Collection API: Zalogowany Parent A ma dostęp (200), anonimowy otrzymuje 401", async () => {
    const anonRes = await fetch(`${DEV_LAB_APP_URL}/api/cards/collection`);
    assert.equal(anonRes.status, 401, "Anonimowy użytkownik otrzymuje 401");

    const authRes = await fetch(`${DEV_LAB_APP_URL}/api/cards/collection`, {
      headers: { "Authorization": `Bearer ${parentAToken}` }
    });
    assert.equal(authRes.status, 200, "Zalogowany rodzic otrzymuje 200");
    const data = await authRes.json();
    assert.ok(Array.isArray(data.allCards), "Zwraca katalog allCards");
    assert.ok(Array.isArray(data.players), "Zwraca publiczny sanitized roster");
  });

  test("8. Attendance API — Granica ról: Parent A nie może zatwierdzić fizycznej obecności (present/absent)", async () => {
    const TEST_MATCH_ID = "c0000001-0000-4000-a000-000000000001";
    const res = await fetch(`${DEV_LAB_APP_URL}/api/matches/attendance`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        matchId: TEST_MATCH_ID,
        playerId: PLAYER_A1_ID,
        status: "present"
      })
    });
    assert.equal(res.status, 403, "Rodzic nie ma uprawnień do zapisu statusu obecności fizycznej present");
  });

  test("9. Attendance API — IDOR Block: Parent A nie może złożyć deklaracji RSVP dla obcego dziecka", async () => {
    const TEST_MATCH_ID = "c0000001-0000-4000-a000-000000000001";
    const res = await fetch(`${DEV_LAB_APP_URL}/api/matches/attendance`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        matchId: TEST_MATCH_ID,
        playerId: PLAYER_B1_ID,
        status: "yes"
      })
    });
    assert.equal(res.status, 403, "Odrzucenie deklaracji RSVP dla obcego dziecka");
  });

  test("10. Player Photo Privacy Gate: Parent A może pobrać URL własnego dziecka, 403 dla obcego", async () => {
    const ownRes = await fetch(`${DEV_LAB_APP_URL}/api/player-photo/${PLAYER_A1_ID}`, {
      headers: { "Authorization": `Bearer ${parentAToken}` }
    });
    assert.equal(ownRes.status, 200, "Własne dziecko -> 200");

    const foreignRes = await fetch(`${DEV_LAB_APP_URL}/api/player-photo/${PLAYER_B1_ID}`, {
      headers: { "Authorization": `Bearer ${parentAToken}` }
    });
    assert.equal(foreignRes.status, 403, "Obce dziecko -> 403 Forbidden");

    const adminRes = await fetch(`${DEV_LAB_APP_URL}/api/player-photo/${PLAYER_B1_ID}`, {
      headers: { "Authorization": `Bearer ${adminToken}` }
    });
    assert.equal(adminRes.status, 200, "Admin ma dostęp klubowy -> 200");
  });

  test("11. Rzeczywiste RLS w lokalnej bazie Supabase: Izolacja zapytań Postgres", async () => {
    // Parent A widzi w parent_players tylko swoje powiązania
    const pRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/parent_players?select=player_id`, {
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentAToken}`
      }
    });
    const linksA = await pRes.json();
    assert.equal(linksA.length, 2, "Parent A ma dokładnie 2 dzieci w bazie");
    const idsA = linksA.map((l: any) => l.player_id);
    assert.ok(idsA.includes(PLAYER_A1_ID));
    assert.ok(idsA.includes(PLAYER_A2_ID));
    assert.ok(!idsA.includes(PLAYER_B1_ID), "Parent A nie widzi powiązań Parenta B");
  });
});
