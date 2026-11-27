import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildCareerViewModel,
  createEmptyCareerViewModel,
  authorizeCareerAccess
} from "@/lib/career/index";

export async function GET(
  req: Request,
  context?: { params: Promise<{ playerId: string }> }
) {
  try {
    const resolvedParams = context?.params ? await context.params : null;
    const paramPlayerId =
      resolvedParams?.playerId && resolvedParams.playerId !== "[playerId]"
        ? resolvedParams.playerId
        : null;

    const { searchParams } = new URL(req.url);
    const requestedPlayerId = paramPlayerId || searchParams.get("playerId") || null;

    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData?.user) {
      return NextResponse.json(
        createEmptyCareerViewModel("restricted", {
          restrictedReason: "Wymagane logowanie do systemu DELTA."
        }),
        { status: 401 }
      );
    }
    const user = authData.user;

    const admin = createAdminClient();

    // 1. Sprawdzenie roli oraz przypisanych dzieci (ochrona IDOR)
    const [{ data: profile }, { data: parentLinks }] = await Promise.all([
      admin.from("profiles").select("role").eq("id", user.id).maybeSingle(),
      admin.from("parent_players").select("player_id").eq("parent_id", user.id)
    ]);

    const isStaff = profile?.role === "admin" || profile?.role === "coach";
    const activeStaffPlayers: string[] = [];
    if (isStaff && !requestedPlayerId) {
      const { data: firstPlayer } = await admin
        .from("players")
        .select("id")
        .eq("active", true)
        .order("display_name")
        .limit(1)
        .maybeSingle();
      if (firstPlayer?.id) activeStaffPlayers.push(firstPlayer.id);
    }

    const authCheck = authorizeCareerAccess(
      {
        userId: user.id,
        role: profile?.role,
        linkedPlayerIds: (parentLinks || []).map((x: any) => String(x.player_id))
      },
      requestedPlayerId,
      activeStaffPlayers
    );

    if (!authCheck.authorized) {
      if (authCheck.httpStatus === 403) {
        return NextResponse.json(
          createEmptyCareerViewModel("restricted", {
            playerId: authCheck.effectivePlayerId || undefined,
            restrictedReason: authCheck.restrictedReason
          }),
          { status: 403 }
        );
      }
      return NextResponse.json(
        createEmptyCareerViewModel("empty", {
          errorMessage: authCheck.errorMessage
        })
      );
    }

    const effectivePlayerId = authCheck.effectivePlayerId!;

    // 2. Pobierz dane zawodnika
    const { data: rawPlayer, error: playerError } = await admin
      .from("players")
      .select("id, display_name, shirt_number, position, photo_path, created_at")
      .eq("id", effectivePlayerId)
      .maybeSingle();

    if (playerError || !rawPlayer) {
      return NextResponse.json(
        createEmptyCareerViewModel("unavailable", {
          playerId: effectivePlayerId,
          errorMessage: "Nie znaleziono zawodnika o podanym identyfikatorze."
        }),
        { status: 404 }
      );
    }

    const nameParts = (rawPlayer.display_name || "").trim().split(/\s+/);
    const derivedFirstName = nameParts[0] || undefined;
    const derivedLastName = nameParts.slice(1).join(" ") || undefined;

    const playerObj = {
      ...rawPlayer,
      first_name: derivedFirstName,
      last_name: derivedLastName
    };

    // 3. Pobierz powiązane dane sportowe równolegle
    const [
      { data: trainingAtt },
      { data: matchesAtt },
      { data: userAchs },
      { data: userCards },
      { data: userPoints }
    ] = await Promise.all([
      admin
        .from("training_attendance")
        .select(`
          training_id,
          status,
          training_sessions:training_id (
            id,
            training_date,
            start_time,
            end_time,
            title,
            location
          )
        `)
        .eq("player_id", effectivePlayerId),

      admin
        .from("match_attendance")
        .select(`
          match_id,
          status,
          matches:match_id (
            id,
            match_date,
            match_time,
            status,
            home_team,
            away_team,
            home_score,
            away_score,
            venue
          )
        `)
        .eq("player_id", effectivePlayerId),

      admin
        .from("user_achievements")
        .select("achievement_id, unlocked_at, is_unlocked")
        .eq("player_id", effectivePlayerId),

      admin
        .from("user_cards")
        .select(`
          id,
          card_id,
          created_at,
          acquisition_source,
          card_definitions:card_id (
            title,
            rarity
          )
        `)
        .eq("user_id", user.id),

      admin
        .from("user_delta_points")
        .select("points_balance")
        .eq("user_id", user.id)
        .maybeSingle()
    ]);

    // Formatowanie treningów
    const mappedTrainings = (trainingAtt || []).map((t: any) => ({
      training_id: t.training_id,
      training_date: t.training_sessions?.training_date || new Date().toISOString().slice(0, 10),
      start_time: t.training_sessions?.start_time,
      end_time: t.training_sessions?.end_time,
      status: t.status,
      title: t.training_sessions?.title,
      location: t.training_sessions?.location,
      is_finished: true
    }));

    // Formatowanie meczów
    const mappedMatches = (matchesAtt || []).map((m: any) => ({
      match_id: m.match_id,
      match_date: m.matches?.match_date,
      status: m.status,
      match_status: m.matches?.status || "played",
      home_score: m.matches?.home_score,
      away_score: m.matches?.away_score,
      location: m.matches?.venue || m.matches?.location,
      opponent: m.matches?.away_team || m.matches?.home_team
    }));

    // Formatowanie osiągnięć
    const mappedAchs = (userAchs || []).map((a: any) => ({
      achievement_id: a.achievement_id,
      unlocked_at: a.unlocked_at,
      is_unlocked: a.is_unlocked,
      is_claimed: true
    }));

    // Formatowanie kart
    const mappedCards = (userCards || []).map((c: any) => ({
      id: c.id,
      card_id: c.card_id,
      card_name: c.card_definitions?.title,
      rarity: c.card_definitions?.rarity,
      created_at: c.created_at,
      acquisition_source: c.acquisition_source
    }));

    const viewModel = buildCareerViewModel({
      player: playerObj,
      trainingAttendance: mappedTrainings,
      matchAttendance: mappedMatches,
      achievements: mappedAchs,
      cards: mappedCards,
      gaming: {
        deltaPointsBalance: userPoints?.points_balance || 0
      }
    });

    return NextResponse.json(viewModel);
  } catch (err: any) {
    console.error("Błąd generowania CareerViewModel:", err);
    return NextResponse.json(
      createEmptyCareerViewModel("error", {
        errorMessage: "Wystąpił wewnętrzny błąd serwera podczas ładowania silnika kariery."
      }),
      { status: 500 }
    );
  }
}
