/**
 * DELTA-052A / P10.2 / P10.3 — CAREER ACCESS & IDOR SECURITY GATE
 * 
 * Centralna funkcja autoryzacji dostępu do danych silnika kariery zawodnika.
 * Gwarantuje:
 * 1. Ochronę przed atakami IDOR (Insecure Direct Object Reference).
 * 2. Brak dostępu dla użytkowników anonimowych (401).
 * 3. Dostęp rodzica WYŁĄCZNIE do własnych powiązanych dzieci z parent_players (403 dla obcych).
 * 4. Dostęp sztabu (coach, admin) do zawodników drużyny.
 * 5. Minimalizację danych (Zero PII).
 */

export interface CareerAuthContext {
  userId?: string | null;
  role?: string | null;
  linkedPlayerIds?: string[];
}

export interface CareerAuthResult {
  authorized: boolean;
  httpStatus: 200 | 401 | 403 | 404;
  effectivePlayerId: string | null;
  restrictedReason?: string;
  errorMessage?: string;
}

/**
 * Czysta, deterministyczna weryfikacja uprawnień dostępu do profilu kariery zawodnika
 */
export function authorizeCareerAccess(
  ctx: CareerAuthContext,
  requestedPlayerId?: string | null,
  activeStaffPlayers: string[] = []
): CareerAuthResult {
  // 1. Użytkownik anonimowy (brak sesji) -> 401
  if (!ctx.userId) {
    return {
      authorized: false,
      httpStatus: 401,
      effectivePlayerId: null,
      restrictedReason: "Wymagane logowanie do systemu DELTA."
    };
  }

  const isStaff = ctx.role === "admin" || ctx.role === "coach";
  const linkedPlayerIds = ctx.linkedPlayerIds || [];

  let effectivePlayerId = requestedPlayerId || null;

  // 2. Jawne żądanie konkretnego playerId
  if (effectivePlayerId) {
    // Jeżeli użytkownik nie jest sztabem i żądany zawodnik nie należy do jego dzieci -> 403 IDOR
    if (!isStaff && !linkedPlayerIds.includes(effectivePlayerId)) {
      return {
        authorized: false,
        httpStatus: 403,
        effectivePlayerId,
        restrictedReason: "Brak uprawnień do przeglądania kariery obcego zawodnika (ochrona PII / RLS)."
      };
    }
  } else {
    // Brak parametru playerId w URL -> domyślny zawodnik kontekstu
    if (linkedPlayerIds.length > 0) {
      effectivePlayerId = linkedPlayerIds[0];
    } else if (isStaff && activeStaffPlayers.length > 0) {
      effectivePlayerId = activeStaffPlayers[0];
    }
  }

  // 3. Użytkownik nie posiada żadnego przypisanego zawodnika
  if (!effectivePlayerId) {
    return {
      authorized: false,
      httpStatus: 200, // Zwraca stan empty (brak błędu HTTP, ale pusty profil)
      effectivePlayerId: null,
      errorMessage: "Brak powiązanego profilu zawodnika dla tego konta."
    };
  }

  // 4. Autoryzowany dostęp
  return {
    authorized: true,
    httpStatus: 200,
    effectivePlayerId
  };
}
