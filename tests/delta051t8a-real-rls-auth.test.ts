import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { assertDevLabIsolation } from "../lib/qa/devLabGuard.ts";

const DEV_LAB_SUPABASE_URL = "http://127.0.0.1:54321";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";

assertDevLabIsolation(DEV_LAB_SUPABASE_URL);

describe("DELTA-051T8A — REAL LOCAL DEV LAB RLS & AUTH SUITE", () => {
  let parentAToken = "";
  let parentBToken = "";
  let coachAToken = "";
  let coachBToken = "";
  let adminToken = "";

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
    return data.access_token;
  }

  test("1. Rzeczywiste uwierzytelnienie kont testowych w Auth API", async () => {
    parentAToken = await login("parent_a@deltalab.local", "Password123!");
    parentBToken = await login("parent_b@deltalab.local", "Password123!");
    coachAToken = await login("coach_a@deltalab.local", "Password123!");
    coachBToken = await login("coach_b@deltalab.local", "Password123!");
    adminToken = await login("admin_qa@deltalab.local", "Password123!");

    assert.ok(parentAToken, "Token Rodzica A poprawnie wygenerowany");
    assert.ok(parentBToken, "Token Rodzica B poprawnie wygenerowany");
    assert.ok(coachAToken, "Token Trenera A poprawnie wygenerowany");
    assert.ok(coachBToken, "Token Trenera B poprawnie wygenerowany");
    assert.ok(adminToken, "Token Administratora poprawnie wygenerowany");
  });

  test("2. Anonimowy dostęp: odczyt tabel prywatnych i powiązań zablokowany", async () => {
    // Odczyt event_private_notes dla anon
    const resNotes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/event_private_notes?select=*`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${ANON_KEY}` }
    });
    const notes = await resNotes.json();
    assert.deepEqual(notes, [], "Anonimowy użytkownik nie może widzieć prywatnych notatek");

    // Odczyt parent_players dla anon
    const resParentPlayers = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/parent_players?select=*`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${ANON_KEY}` }
    });
    const pp = await resParentPlayers.json();
    assert.deepEqual(pp, [], "Anonimowy użytkownik nie ma wglądu w powiązania rodzic-dziecko");
  });

  test("3. Izolacja danych rodzin (Parent A vs Parent B): relacja parent_players", async () => {
    // Parent A widzi tylko swoje dzieci
    const resA = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/parent_players?select=*`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentAToken}` }
    });
    const playersA = await resA.json();
    assert.ok(Array.isArray(playersA), "Odpowiedź dla Parent A jest tablicą");
    assert.ok(playersA.length >= 2, "Parent A ma przypisane co najmniej 2 dzieci");
    for (const row of playersA) {
      assert.equal(row.parent_id, "11111111-1111-4111-a111-000000000001", "Parent A widzi wyłącznie rekordy ze swoim parent_id");
    }

    // Parent B widzi tylko swoje dzieci
    const resB = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/parent_players?select=*`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentBToken}` }
    });
    const playersB = await resB.json();
    assert.ok(Array.isArray(playersB), "Odpowiedź dla Parent B jest tablicą");
    assert.ok(playersB.length >= 1, "Parent B ma przypisane dziecko");
    for (const row of playersB) {
      assert.equal(row.parent_id, "22222222-2222-4222-a222-000000000002", "Parent B widzi wyłącznie rekordy ze swoim parent_id");
    }
  });

  test("4. Prywatne notatki do wydarzeń (event_private_notes): ścisła izolacja użytkowników", async () => {
    // Znajdź wydarzenie publiczne
    const evRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/team_events?select=id&limit=1`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentAToken}` }
    });
    const events = await evRes.json();
    assert.ok(events.length > 0, "Dostępne wydarzenie");
    const eventId = events[0].id;

    // Najpierw wyczyść ewentualne notatki z poprzedniego uruchomienia testu dla czystości asercji
    await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/event_private_notes?event_id=eq.${eventId}&user_id=eq.11111111-1111-4111-a111-000000000001`, {
      method: "DELETE",
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentAToken}` }
    });

    // Parent A dodaje prywatną notatkę
    const insertRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/event_private_notes`, {
      method: "POST",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
      },
      body: JSON.stringify({
        event_id: eventId,
        user_id: "11111111-1111-4111-a111-000000000001",
        note: "Prywatna notatka Rodzica A: odebrać syna 15 min wcześniej"
      })
    });
    assert.ok(insertRes.ok, "Parent A dodał prywatną notatkę");

    // Parent B próbuje odczytać notatki dla tego wydarzenia
    const readB = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/event_private_notes?select=*`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentBToken}` }
    });
    const notesB = await readB.json();
    const leaked = notesB.find((n: any) => n.user_id === "11111111-1111-4111-a111-000000000001");
    assert.equal(leaked, undefined, "Parent B NIE MOŻE widzieć prywatnej notatki Parent A");

    // Próba podszycia się: Parent B próbuje wstawić notatkę z cudzym user_id (Parent A)
    const spoofRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/event_private_notes`, {
      method: "POST",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentBToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        event_id: eventId,
        user_id: "11111111-1111-4111-a111-000000000001",
        note: "Próba fałszerstwa przez Parent B"
      })
    });
    assert.equal(spoofRes.ok, false, "RLS musi zablokować fałszowanie właściciela notatki (WITH CHECK)");
  });

  test("5. Ochrona modyfikacji danych meczowych: Parent nie może edytować wyniku gry treningowej", async () => {
    const gameRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_games?select=id,team_a_score&limit=1`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${parentAToken}` }
    });
    const games = await gameRes.json();
    assert.ok(games.length > 0, "Dostępna gra treningowa");
    const game = games[0];

    const patchRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_games?id=eq.${game.id}`, {
      method: "PATCH",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${parentAToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ team_a_score: 99 })
    });
    
    // Zweryfikuj, że wynik nie został zmieniony
    const verifyRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_games?id=eq.${game.id}`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const updated = await verifyRes.json();
    assert.notEqual(updated[0].team_a_score, 99, "Parent nie ma uprawnień do modyfikacji wyniku");
  });

  test("6. Uprawnienia trenerskie: Coach A może aktualizować obecność i gry kontrolne", async () => {
    const sessionRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_sessions?select=id&limit=1`, {
      headers: { "apikey": ANON_KEY, "Authorization": `Bearer ${coachAToken}` }
    });
    const sessions = await sessionRes.json();
    assert.ok(sessions.length > 0, "Dostępna sesja treningowa");
    const sessionId = sessions[0].id;

    // Trener A aktualizuje obecność zawodnika
    const playerId = "a0000001-0000-4000-a000-000000000001";
    const upsertRes = await fetch(`${DEV_LAB_SUPABASE_URL}/rest/v1/training_attendance`, {
      method: "POST",
      headers: {
        "apikey": ANON_KEY,
        "Authorization": `Bearer ${coachAToken}`,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=representation"
      },
      body: JSON.stringify({
        training_id: sessionId,
        player_id: playerId,
        status: "present",
        updated_by: "44444444-4444-4444-a444-000000000004"
      })
    });
    assert.ok(upsertRes.ok, "Coach A z powodzeniem zapisał obecność");
  });
});
