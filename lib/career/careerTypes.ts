/**
 * DELTA-052A — CAREER ENGINE CORE TYPES
 * 
 * Centralny model typów dla silnika kariery zawodnika DELTA.
 * Całkowicie niezależny od warstwy wizualnej, ściśle typowany i deterministyczny.
 */

// ==========================================
// 1. DATA STATUS & AVAILABILITY
// ==========================================

export type CareerDataStatus = 
  | "loading"
  | "empty"
  | "restricted"
  | "unavailable"
  | "error"
  | "ready";

export interface DataAvailabilityInfo {
  status: CareerDataStatus;
  isReady: boolean;
  isEmpty: boolean;
  isRestricted: boolean;
  isUnavailable: boolean;
  errorMessage?: string;
  restrictedReason?: string;
  sourceOfTruth: {
    officialMatches: string;
    trainingSessions: string;
    achievements: string;
    cards: string;
    xp: string;
  };
}

// ==========================================
// 2. PLAYER IDENTITY & SPORT PASSPORT
// ==========================================

export interface PlayerIdentity {
  playerId: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  shirtNumber: number | null;
  position: string | null;
  photoUrl: string | null;
  primaryTeamId?: string | null;
  primaryTeamName?: string | null;
  ageCategory?: string | null; // np. "Rocznik 2018 (Skrzaty/Żaki)"
  currentClub: {
    clubId: string;
    clubName: string;
    sportDiscipline: "football" | string;
    joinedDate: string | null;
  };
  sportPassport: {
    isMultiClubReady: boolean;
    registeredClubsCount: number;
    totalRegisteredSeasons: number;
    clubAffiliations: ClubAffiliation[];
  };
}

export interface ClubAffiliation {
  clubId: string;
  clubName: string;
  discipline: string;
  startDate: string;
  endDate: string | null; // null oznacza aktualny klub
  role: string;
  isCurrent: boolean;
}

// ==========================================
// 3. STATYSTYKI SPORTOWE (ŚCIŚLE ROZDZIELONE)
// ==========================================

export interface TrainingStats {
  verifiedAttendanceCount: number; // Wyłącznie status "present" po zakończeniu
  rsvpYesCount: number;            // Deklaracje gotowości rodzica (0 XP)
  rsvpNoCount: number;             // Deklaracje nieobecności
  excusedCount: number;
  totalScheduled: number;
  attendanceRatePercent: number;  // verified / (verified + absent)
  attendanceStreak: number;       // Bieżąca zweryfikowana seria
  longestAttendanceStreak: number;// Rekordowa seria zweryfikowana
  firstTrainingDate: string | null;
  lastTrainingDate: string | null;
}

export interface OfficialMatchStats {
  playedMatchesCount: number;     // Wyłącznie mecze "played" z obecnością "present"
  starterMatchesCount: number;    // W pierwszym składzie
  substituteMatchesCount: number;
  captainMatchesCount: number;    // Wyprowadzenie zespołu z opaską kapitana
  goals: number;                  // Rzeczywiste gole z oficjalnych meczów
  assists: number;                // Rzeczywiste asysty z oficjalnych meczów
  hatTricksCount: number;         // Mecze z min. 3 golami
  braceCount: number;             // Mecze z dokładnie 2 golami
  cleanSheetsGoalkeeper: number;  // Dla bramkarzy z czystym kontem
  firstMatchDate: string | null;
  lastMatchDate: string | null;
}

export interface GamingAndCollectionStats {
  unopenedPacksCount: number;
  cardsOwnedCount: number;
  uniqueCardsCount: number;
  totalCardsInCatalog: number;
  collectionCompletionPercent: number;
  specialCardsCount: number;      // Karty RARE / GOLD / INFERNO / LEGEND
  completedMissionsCount: number;
  unclaimedAchievementsCount: number;
  deltaPointsBalance: number;
  streakCount: number;
  canDailySpin: boolean;
}

// ==========================================
// 4. CAREER OVERVIEW & PROGRESSION
// ==========================================

export interface CareerProgression {
  totalSportsXp: number;          // Wyłącznie zweryfikowane XP (Trening +40, Mecz +60)
  playerLevel: number;
  currentLevelXp: number;
  xpNeededForNextLevel: number;
  levelProgressPercent: number;
  stadiumTierId: string;
  stadiumTierName: string;
  nextStadiumTierName: string | null;
  xpToNextStadiumTier: number;
}

export interface CareerOverview {
  playerIdentity: PlayerIdentity;
  progression: CareerProgression;
  trainingSummary: TrainingStats;
  officialMatchSummary: OfficialMatchStats;
  gamingSummary: GamingAndCollectionStats;
}

// ==========================================
// 5. CAREER TIMELINE
// ==========================================

export type TimelineEventCategory =
  | "career_milestone"
  | "official_match"
  | "training_session"
  | "achievement_unlocked"
  | "card_acquisition"
  | "mission_completed";

export interface CareerTimelineEvent {
  id: string;                      // Stabilny deterministyczny ID: e.g. "match-played-{matchId}", "tr-present-{trainingId}"
  date: string;                    // ISO date string YYYY-MM-DD
  dateTime?: string;               // ISO datetime if available
  timestamp: number;               // Unix timestamp ms dla sortowania
  category: TimelineEventCategory;
  title: string;
  subtitle: string;
  source: "official_match" | "training_attendance" | "user_achievements" | "user_cards" | "club_milestone";
  sourceId: string;
  xpEarned: number;                // Rzeczywiste przyznane XP (0 dla RSVP, 40 dla tr, 60 dla match)
  dpEarned?: number;               // DP jeśli dotyczy osiągnięcia
  badgeLabel?: string;
  iconName: string;
  metadata?: {
    score?: string;
    opponent?: string;
    result?: "W" | "D" | "L";
    goals?: number;
    assists?: number;
    isCaptain?: boolean;
    isStarter?: boolean;
    location?: string;
    rarity?: string;
    cardName?: string;
    seasonId?: string;
  };
}

// ==========================================
// 6. ACHIEVEMENTS & MILESTONES
// ==========================================

export type AchievementGroup =
  | "attendance"
  | "matches"
  | "goals"
  | "team"
  | "collection"
  | "inferno";

export interface CareerAchievementItem {
  id: string;
  code: string;
  name: string;
  description: string;
  group: AchievementGroup;
  rarity: "common" | "rare" | "gold" | "matchday" | "inferno" | "legend";
  currentValue: number;
  targetValue: number;
  progressPercent: number;
  status: "LOCKED" | "IN_PROGRESS" | "UNLOCKED";
  isUnlocked: boolean;
  unlockedAt: string | null;
  iconName: string;
  rewardDp: number;
  rewardCardType?: string;
  rewardLabel?: string;
  isClaimed: boolean;
  isProposalRule?: boolean;        // Oznaczenie czy reguła jest nową propozycją DELTA-052 do zatwierdzenia
}

export interface CareerMilestoneItem {
  id: string;
  category: "trainings" | "matches" | "goals" | "xp" | "tenure";
  title: string;
  description: string;
  achieved: boolean;
  achievedDate: string | null;
  threshold: number;
  currentValue: number;
  iconName: string;
}

// ==========================================
// 7. CAREER RECORDS
// ==========================================

export interface PersonalRecordItem {
  id: string;
  key: string;
  title: string;
  value: number;
  formattedValue: string;
  unit?: string;
  recordCategory: "official_match" | "training" | "streak" | "career";
  dateAchieved?: string | null;
  opponentOrContext?: string | null;
  isSeasonRecord?: boolean;
  isAllTimeRecord: boolean;
}

export interface CareerPersonalRecords {
  mostGoalsSingleMatch: PersonalRecordItem;
  mostAssistsSingleMatch: PersonalRecordItem;
  longestAttendanceStreak: PersonalRecordItem;
  totalVerifiedTrainings: PersonalRecordItem;
  totalOfficialMatches: PersonalRecordItem;
  totalCaptainAppearances: PersonalRecordItem;
  totalCareerGoals: PersonalRecordItem;
}

// ==========================================
// 8. SEASONS
// ==========================================

export interface SeasonCareerRecord {
  seasonId: string;
  seasonName: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  trainingStats: {
    attendedCount: number;
    attendanceRatePercent: number;
    trainingXp: number;
  };
  matchStats: {
    playedCount: number;
    goals: number;
    assists: number;
    captainCount: number;
    matchXp: number;
  };
  seasonTotalXp: number;
  achievementsUnlockedCount: number;
}

export interface SeasonComparison {
  currentSeason: SeasonCareerRecord | null;
  allSeasons: SeasonCareerRecord[];
  allTimeAggregation: {
    totalSeasonsCount: number;
    totalSportsXp: number;
    totalMatches: number;
    totalGoals: number;
    totalAssists: number;
    totalTrainings: number;
  };
}

// ==========================================
// 9. UNIFIED CAREER VIEWMODEL (FOR CODEX)
// ==========================================

export interface CareerViewModel {
  availability: DataAvailabilityInfo;
  playerIdentity: PlayerIdentity;
  overview: CareerOverview;
  trainingStats: TrainingStats;
  officialMatchStats: OfficialMatchStats;
  personalRecords: CareerPersonalRecords;
  timeline: CareerTimelineEvent[];
  achievements: {
    all: CareerAchievementItem[];
    unlockedCount: number;
    totalCount: number;
    completionPercent: number;
    unclaimedRewardsCount: number;
  };
  milestones: CareerMilestoneItem[];
  seasons: SeasonComparison;
  collectionProgress: {
    totalOwned: number;
    uniqueCards: number;
    totalCatalogCards: number;
    completionPercent: number;
    unopenedPacks: number;
    specialCardsCount: number;
  };
}
