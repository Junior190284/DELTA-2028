/**
 * DELTA ELITE 5.0 — CAREER CONTRACT TYPES
 * 
 * Zgodne w 100% z modelem DELTA-052A (lib/career/careerTypes.ts).
 * Izolowane w worktree ELITE 5.0, umożliwiające typowanie CareerViewModel
 * bez wykonywania merge/cherry-pick z gałęzi Antigravity.
 */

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

export interface ClubAffiliation {
  clubId: string;
  clubName: string;
  discipline: string;
  startDate: string;
  endDate: string | null;
  role: string;
  isCurrent: boolean;
}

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
  ageCategory?: string | null;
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

export interface TrainingStats {
  verifiedAttendanceCount: number; // Wyłącznie status "present" (+40 XP)
  rsvpYesCount: number;            // Zgłoszenie rodzica (0 XP)
  rsvpNoCount: number;
  excusedCount: number;
  totalScheduled: number;
  attendanceRatePercent: number;
  attendanceStreak: number;
  longestAttendanceStreak: number;
  firstTrainingDate: string | null;
  lastTrainingDate: string | null;
}

export interface OfficialMatchStats {
  playedMatchesCount: number;     // Wyłącznie mecz "played" z obecnością "present" (+60 XP)
  starterMatchesCount: number;
  substituteMatchesCount: number;
  captainMatchesCount: number;
  goals: number;
  assists: number;
  hatTricksCount: number;
  braceCount: number;
  cleanSheetsGoalkeeper: number;
  firstMatchDate: string | null;
  lastMatchDate: string | null;
}

export interface GamingAndCollectionStats {
  unopenedPacksCount: number;
  cardsOwnedCount: number;
  uniqueCardsCount: number;
  totalCardsInCatalog: number;
  collectionCompletionPercent: number;
  specialCardsCount: number;
  completedMissionsCount: number;
  unclaimedAchievementsCount: number;
  deltaPointsBalance: number;
  streakCount: number;
  canDailySpin: boolean;
}

export interface CareerProgression {
  totalSportsXp: number;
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

export type TimelineEventCategory =
  | "career_milestone"
  | "official_match"
  | "training_session"
  | "achievement_unlocked"
  | "card_acquisition"
  | "mission_completed";

export interface CareerTimelineEvent {
  id: string;
  date: string;
  dateTime?: string;
  timestamp: number;
  category: TimelineEventCategory;
  title: string;
  subtitle: string;
  source: "official_match" | "training_attendance" | "user_achievements" | "user_cards" | "club_milestone";
  sourceId: string;
  xpEarned: number;
  dpEarned?: number;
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
  isProposalRule?: boolean;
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
