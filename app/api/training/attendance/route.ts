import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/current-profile";

export const dynamic = "force-dynamic";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(id: unknown): id is string {
  return typeof id === "string" && UUID_REGEX.test(id);
}

export async function POST(req: NextRequest) {
  try {
    const { user, profile, error: authError } = await getCurrentProfile(req);
    if (!user || authError) {
      return NextResponse.json({ success: false, error: "Brak autoryzacji sesji użytkownika" }, { status: 401 });
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, error: "Nieprawidłowy format treści żądania (wymagany JSON)" }, { status: 400 });
    }

    const { trainingId, playerId, status } = body || {};

    if (!trainingId || !playerId || !status) {
      return NextResponse.json(
        { success: false, error: "Wymagane parametry: trainingId, playerId, status" },
        { status: 400 }
      );
    }

    if (!isValidUuid(trainingId) || !isValidUuid(playerId)) {
      return NextResponse.json(
        { success: false, error: "Nieprawidłowy format identyfikatora UUID (trainingId lub playerId)" },
        { status: 400 }
      );
    }

    const allowedStatuses = ["yes", "no", "maybe", "present", "absent"];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Nieobsługiwany status: ${status}` },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // 1. Sprawdzenie istnienia sesji treningowej w bazie (lub utworzenie rekordu dla oficjalnego treningu)
    let { data: training, error: trainingErr } = await admin
      .from("training_sessions")
      .select("id")
      .eq("id", trainingId)
      .maybeSingle();

    if (trainingErr || !training) {
      // Sprawdź czy to powiązane wydarzenie w team_events
      const { data: teamEv } = await admin
        .from("team_events")
        .select("id, event_date, start_time, end_time, location, title, details")
        .eq("id", trainingId)
        .maybeSingle();

      if (teamEv) {
        // Utwórz powiązany rekord w training_sessions z zachowaniem tego samego id
        const { data: createdSession } = await admin
          .from("training_sessions")
          .insert({
            id: teamEv.id,
            training_date: teamEv.event_date,
            start_time: teamEv.start_time || "17:00",
            end_time: teamEv.end_time || "18:30",
            location: teamEv.location || "Górny Mokotów",
            title: teamEv.title || "Trening",
            notes: teamEv.details || null,
          })
          .select("id")
          .single();
        if (createdSession) training = createdSession;
      }
    }

    if (!training) {
      return NextResponse.json(
        { success: false, error: "Nie znaleziono sesji treningowej w bazie danych" },
        { status: 404 }
      );
    }

    // 2. Sprawdzenie istnienia zawodnika w bazie
    const { data: player, error: playerErr } = await admin
      .from("players")
      .select("id")
      .eq("id", playerId)
      .maybeSingle();

    if (playerErr || !player) {
      return NextResponse.json(
        { success: false, error: "Nie znaleziono zawodnika w bazie danych" },
        { status: 404 }
      );
    }

    // 3. Sprawdzenie uprawnień sztabu (admin / coach z uprawnieniami)
    let isStaff = false;
    if (profile?.role === "admin") {
      isStaff = true;
    } else if (profile?.role === "coach") {
      const { data: perm } = await admin
        .from("user_permissions")
        .select("can_manage_training, can_manage_training_attendance")
        .eq("user_id", user.id)
        .maybeSingle();

      if (perm) {
        isStaff = Boolean(perm.can_manage_training || perm.can_manage_training_attendance);
      } else {
        // SEC-03: Fail-closed — brak rekordu w user_permissions oznacza brak uprawnień zarządczych
        isStaff = false;
      }
    }

    // 4. Sprawdzenie powiązania rodzic - dziecko w tabeli parent_players
    const { data: parentLink } = await admin
      .from("parent_players")
      .select("player_id")
      .eq("parent_id", user.id)
      .eq("player_id", playerId)
      .maybeSingle();

    const isParentOfChild = Boolean(parentLink);

    // Odrzucenie: użytkownik nie jest ani uprawnionym sztabem ani rodzicem tego zawodnika
    if (!isStaff && !isParentOfChild) {
      return NextResponse.json(
        { success: false, error: "Brak uprawnień: nie jesteś powiązanym opiekunem tego zawodnika ani uprawnionym sztabem" },
        { status: 403 }
      );
    }

    // Odrzucenie: rodzic próbuje zatwierdzić status 'present' lub 'absent' (funkcja wyłącznie dla trenera)
    if (!isStaff && (status === "present" || status === "absent")) {
      return NextResponse.json(
        { success: false, error: "Brak uprawnień: tylko uprawniony trener może zatwierdzać obecność na boisku" },
        { status: 403 }
      );
    }

    // 5. OCHRONA STATUSU PRESENT / ABSENT:
    // Jeśli obecność została już potwierdzona przez trenera (present / absent), deklaracja rodzica nie może jej nadpisać
    const { data: existing } = await admin
      .from("training_attendance")
      .select("status, updated_by")
      .eq("training_id", trainingId)
      .eq("player_id", playerId)
      .maybeSingle();

    if (!isStaff && existing && (existing.status === "present" || existing.status === "absent")) {
      return NextResponse.json(
        {
          success: false,
          error: "Obecność na boisku została już potwierdzona przez trenera. Deklaracja rodzica nie może nadpisać obecności."
        },
        { status: 409 }
      );
    }

    // 6. Bezpieczny zapis przez klienta serwerowego z ignorowaniem sfalszowanego updated_by z żądania
    const { data, error: dbError } = await admin
      .from("training_attendance")
      .upsert(
        {
          training_id: trainingId,
          player_id: playerId,
          status,
          updated_by: user.id,
          updated_at: new Date().toISOString()
        },
        { onConflict: "training_id,player_id" }
      )
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("Training attendance API error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
