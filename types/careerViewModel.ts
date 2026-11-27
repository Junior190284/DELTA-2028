/**
 * DELTA ELITE 5.0 — CAREER CONTRACT TYPES
 * 
 * Centralny model typów dla silnika kariery zawodnika DELTA.
 * Re-exportuje autorytatywny model typów z lib/career/careerTypes.ts.
 * 
 * Reguły integralności frekwencji:
 * - verifiedAttendanceCount: Wyłącznie status "present" po zakończeniu (+40 XP)
 * - rsvpYesCount: Deklaracje gotowości rodzica (0 XP za RSVP)
 */

export * from "@/lib/career/careerTypes";
