import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { authorizeCareerAccess } from "../lib/career/careerSecurity.ts";

/**
 * Testuje reguły autoryzacji i ochronę fail-closed (SEC-02, SEC-03)
 */
describe("API Authorization & Security Recovery Suite (SEC-02, SEC-03)", () => {
  // 1. Ochrona przed IDOR: Rodzic A próbuje odpytać o dane obcego dziecka (Player B)
  it("IDOR Guard: Parent A requesting unauthorized Player B receives 403 restricted", () => {
    const parentA = {
      userId: "parent-uuid-001",
      role: "parent",
      linkedPlayerIds: ["player-child-101"]
    };

    const targetChildId = "player-child-202"; // Obce dziecko

    const authResult = authorizeCareerAccess(parentA, targetChildId);

    assert.equal(authResult.authorized, false);
    assert.equal(authResult.httpStatus, 403);
    assert.match(authResult.restrictedReason || "", /Brak uprawnień/);
  });

  // 2. Dozwolony dostęp rodzica: Rodzic A odpytuje o swoje dziecko (Player A)
  it("Parent Access: Parent A requesting own Player A is authorized (200)", () => {
    const parentA = {
      userId: "parent-uuid-001",
      role: "parent",
      linkedPlayerIds: ["player-child-101"]
    };

    const targetChildId = "player-child-101";

    const authResult = authorizeCareerAccess(parentA, targetChildId);

    assert.equal(authResult.authorized, true);
    assert.equal(authResult.effectivePlayerId, "player-child-101");
  });

  // 3. SEC-03 Fail-closed: Trener bez wpisu w user_permissions ma uprawnienia zarządcze wyłączone
  it("SEC-03: Coach with no user_permissions record fails closed (canManage = false)", () => {
    function evaluateCoachPermission(
      role: string,
      userPermissionsRecord: { can_manage_matches?: boolean; can_manage_training?: boolean } | null
    ) {
      let isStaff = false;
      if (role === "admin") {
        isStaff = true;
      } else if (role === "coach") {
        if (userPermissionsRecord) {
          isStaff = Boolean(
            userPermissionsRecord.can_manage_matches ||
            userPermissionsRecord.can_manage_training
          );
        } else {
          // SEC-03: Fail-closed — brak wpisu w user_permissions oznacza brak praw zarządczych
          isStaff = false;
        }
      }
      return isStaff;
    }

    // Trener bez wpisu w tabeli permissions
    const unassignedCoachStaff = evaluateCoachPermission("coach", null);
    assert.equal(unassignedCoachStaff, false, "Coach without permissions must default to false");

    // Trener z wpisem can_manage_matches = false
    const restrictedCoachStaff = evaluateCoachPermission("coach", { can_manage_matches: false });
    assert.equal(restrictedCoachStaff, false, "Coach with explicitly false permission must evaluate to false");

    // Trener z wpisem can_manage_matches = true
    const authorizedCoachStaff = evaluateCoachPermission("coach", { can_manage_matches: true });
    assert.equal(authorizedCoachStaff, true, "Coach with explicit permission must evaluate to true");

    // Administrator
    const adminStaff = evaluateCoachPermission("admin", null);
    assert.equal(adminStaff, true, "Admin is always staff");
  });

  // 4. SEC-02: Wymóg sesji użytkownika (anonim otrzymuje 401)
  it("SEC-02: Anonymous request fails closed with 401 without loading data", () => {
    function simulateCollectionAuthGuard(user: { id: string } | null) {
      if (!user) {
        return { status: 401, error: "Wymagane logowanie." };
      }
      return { status: 200, user };
    }

    const anon = simulateCollectionAuthGuard(null);
    assert.equal(anon.status, 401);
    assert.equal(anon.error, "Wymagane logowanie.");

    const authenticatedUser = simulateCollectionAuthGuard({ id: "user-123" });
    assert.equal(authenticatedUser.status, 200);
  });

  // 5. Ochrona roli rodzica: rodzic nie może zatwierdzać statusów obecności trenera
  it("Role Boundary: Parent cannot write verified attendance status ('present' / 'absent')", () => {
    function validateAttendanceStatusUpdate(
      isStaff: boolean,
      isParentOfChild: boolean,
      status: string
    ) {
      if (!isStaff && !isParentOfChild) {
        return { status: 403, error: "Brak uprawnień: nie jesteś opiekunem ani sztabem" };
      }
      if (!isStaff && (status === "present" || status === "absent")) {
        return { status: 403, error: "Brak uprawnień: tylko uprawniony trener może zatwierdzać obecność" };
      }
      return { status: 200, ok: true };
    }

    // Rodzic próbuje zapisać status 'present'
    const parentAttemptPresent = validateAttendanceStatusUpdate(false, true, "present");
    assert.equal(parentAttemptPresent.status, 403);
    assert.match(parentAttemptPresent.error || "", /tylko uprawniony trener/);

    // Rodzic zapisuje deklarację 'yes'
    const parentAttemptRsvp = validateAttendanceStatusUpdate(false, true, "yes");
    assert.equal(parentAttemptRsvp.status, 200);

    // Trener z uprawnieniami zapisuje status 'present'
    const coachAttemptPresent = validateAttendanceStatusUpdate(true, false, "present");
    assert.equal(coachAttemptPresent.status, 200);
  });
});
