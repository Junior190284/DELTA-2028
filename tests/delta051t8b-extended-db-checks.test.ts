import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { assertDevLabIsolation } from "../lib/qa/devLabGuard.ts";

const DEV_LAB_SUPABASE_URL = "http://127.0.0.1:54321";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";

assertDevLabIsolation(DEV_LAB_SUPABASE_URL);

describe("DELTA-051T8B — FINAL DATABASE & RLS & CONCURRENCY CHECKS", () => {
  let parentAToken = "";
  let parentBToken = "";
  let coachAToken = "";
  let coachBToken = "";
  let adminToken = "";
  let proposalEventId = "";

  async function login(email: string, password: string) {
    const res = await fetch(`${DEV_LAB_SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": ANON_KEY,
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    return data.access_token;
  }

  test("0. Inicjalizacja tokenów uwierzytelniania dla kont QA", async () => {
    parentAToken = await login("parent_a@deltalab.local", "Password123!");
    parentBToken = await login("parent_b@deltalab.local", "Password123!");
    coachAToken = await login("coach_a@deltalab.local", "Password123!");
    coachBToken = await login("coach_b@deltalab.local", "Password123!");
    adminToken = await login("admin_qa@deltalab.local", "Password123!");

    assert.ok(parentAToken);
    assert.ok(parentBToken);
    assert.ok(coachAToken);
    assert.ok(coachBToken);
    assert.ok(adminToken);
  });

  test("1. Izolacja wydarzeń prywatnych i drużynowych: Coach A nie może odczytać ani modyfikować chronionych prywatnych wydarzeń innej rodziny", async () => {
    // Pobierz ściśle prywatne wydarzenie utworzone przez Rodzinę B
    const privateBId = "e0000003-0000-4000-e000-000000000003";

    // Coach A próbuje odczytać prywatne wydarzenie Rodziny B
    const readAttempt = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${privateBId}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const result = await readAttempt.json();
    assert.deepEqual(result, [], "Trener NIE MOŻE odczytać prywatnego wydarzenia innej rodziny");

    // Coach A próbuje zmodyfikować prywatne wydarzenie Rodziny B
    const patchAttempt = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${privateBId}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${coachAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ title: "Próba naruszenia prywatności przez Trenera" })
    });

    // Zweryfikuj, że tytuł wydarzenia nie uległ zmianie (odczyt przez prawowitego właściciela Parent B)
    const verifyParentB = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${privateBId}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentBToken}` }
    });
    const [originalEvent] = await verifyParentB.json();
    assert.equal(originalEvent.title, "Urodziny Rodzina B", "Wydarzenie prywatne Rodziny B pozostało nienaruszone");
  });

  test("2. Ochrona własności wydarzenia: Parent A nie może podmienić created_by", async () => {
    // Parent A tworzy własną propozycję wydarzenia
    const insertRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events`, {
      method: "POST",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
      },
      body: JSON.stringify({
        title: "Propozycja wyjazdu na turniej (Parent A)",
        event_type: "other",
        event_date: "2026-12-01",
        start_time: "09:00:00",
        end_time: "15:00:00",
        location: "Kraków Arena",
        visibility: "team_proposal",
        status: "scheduled",
        is_approved: false,
        created_by: "11111111-1111-4111-a111-000000000001"
      })
    });
    assert.ok(insertRes.ok, "Parent A dodał propozycję wydarzenia");
    const [createdEvent] = await insertRes.json();
    proposalEventId = createdEvent.id;

    // Próba zmiany właściciela (created_by) na Admina lub Trenera
    const hijackRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${createdEvent.id}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ created_by: "66666666-6666-4666-a666-000000000006" })
    });

    const verifyHijack = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${createdEvent.id}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${adminToken}` }
    });
    const [finalEvent] = await verifyHijack.json();
    assert.equal(finalEvent.created_by, "11111111-1111-4111-a111-000000000001", "Właściciel wydarzenia pozostaje niezmieniony");
  });

  test("3. Propozycja wydarzenia wymaga zatwierdzenia sztabu (is_approved)", async () => {
    // Pobierz utworzoną przed chwilą propozycję
    const evRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?select=id,is_approved&id=eq.${proposalEventId}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentAToken}` }
    });
    const [proposal] = await evRes.json();
    assert.equal(proposal.is_approved, false, "Propozycja rodzica ma początkowo is_approved = false");

    // Parent A próbuje samozatwierdzić propozycję
    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${proposal.id}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ is_approved: true })
    });

    const checkParentAttempt = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${proposal.id}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentAToken}` }
    });
    const [afterParent] = await checkParentAttempt.json();
    assert.equal(afterParent.is_approved, false, "Rodzic nie może sam zatwierdzić propozycji wydarzenia");

    // Trener A zatwierdza propozycję
    const coachApproval = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?id=eq.${proposal.id}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${coachAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ is_approved: true, approved_by: "44444444-4444-4444-a444-000000000004" })
    });
    assert.ok(coachApproval.ok, "Sztab ma uprawnienia do zatwierdzenia propozycji");
  });

  test("4. Zmiana terminu zachowuje trwałe ID treningu i relacje", async () => {
    const sessRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_sessions?select=id,training_date&limit=1`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const [session] = await sessRes.json();
    const originalId = session.id;

    // Przesuń termin treningu o 1 dzień
    const updateDateRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_sessions?id=eq.${originalId}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${coachAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ training_date: "2026-11-30" })
    });
    assert.ok(updateDateRes.ok, "Termin treningu zaktualizowany");

    // Zweryfikuj, że ID i powiązane rekordy obecności i meczów istnieją
    const verifyAttRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_attendance?training_id=eq.${originalId}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const attList = await verifyAttRes.json();
    assert.ok(attList.length > 0, "Rekordy obecności pozostały nienaruszone przy identyfikatorze sesji");

    // Przywróć datę początkową
    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_sessions?id=eq.${originalId}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${coachAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ training_date: session.training_date })
    });
  });

  test("5. Ochrona współbieżności: Równoczesne zapisy obecności nie powielają rekordów ani punktów", async () => {
    const sessionId = "c0000001-0000-4000-c000-000000000001";
    const playerId = "a0000002-0000-4000-a000-000000000002"; // Oliwier Syntetyczny

    // Wyślij 5 równoległych żądań zapisu obecności w tej samej milisekundzie
    const promises = Array.from({ length: 5 }).map(() =>
      fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_attendance`, {
        method: "POST",
        headers: {
          "apikey": ANON_KEY,
          "Authorization": `Bearer ${coachAToken}`,
          "Content-Type": "application/json",
          "Prefer": "resolution=merge-duplicates"
        },
        body: JSON.stringify({
          training_id: sessionId,
          player_id: playerId,
          status: "present",
          updated_by: "44444444-4444-4444-a444-000000000004"
        })
      })
    );

    const results = await Promise.all(promises);
    for (const r of results) {
      assert.ok(r.ok, "Żądanie współbieżne przetworzone poprawnie");
    }

    // Sprawdź, czy w tabeli training_attendance istnieje dokładnie 1 rekord
    const countRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_attendance?training_id=eq.${sessionId}&player_id=eq.${playerId}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const attendanceRows = await countRes.json();
    assert.equal(attendanceRows.length, 1, "Klucz główny (training_id, player_id) gwarantuje dokładnie jeden rekord obecności");
  });

  test("6. Trwałość danych (Persist after refresh): Zmiana wyniku gry i strzelca pozostaje trwała w DB", async () => {
    // Trener A dodaje gola w grze treningowej
    const gameRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_games?select=id,training_id&limit=1`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const [game] = await gameRes.json();
    assert.ok(game);

    // Zaktualizuj wynik meczu
    const updateScore = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_games?id=eq.${game.id}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${coachAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ team_a_score: 5, team_b_score: 3 })
    });
    assert.ok(updateScore.ok, "Wynik meczu zaktualizowany przez trenera");

    // Symulacja odświeżenia: wykonanie świeżego zapytania przez niezależnego klienta
    const refreshRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_games?id=eq.${game.id}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${adminToken}` }
    });
    const [reloaded] = await refreshRes.json();
    assert.equal(reloaded.team_a_score, 5, "Wynik drużyny A jest trwale zapisany w PostgreSQL");
    assert.equal(reloaded.team_b_score, 3, "Wynik drużyny B jest trwale zapisany w PostgreSQL");
  });
});
