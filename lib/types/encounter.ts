export type EncounterDifficulty = 'low' | 'moderate' | 'high';
export type EncounterRatingLevel = EncounterDifficulty | 'trivial' | 'beyond_high';
export type EncounterStyle = 'boss' | 'boss_and_helpers' | 'group' | 'horde';
export type EncounterBudgets = Record<EncounterDifficulty, number>;

export interface SuggestedMonster {
    enemy_id: number;
    name: string;
    count: number;
    challenge_rating: string;
    creature_type: string;
    xp: number;
    above_level: boolean;
    dangerous_spells: boolean;
}

export interface EncounterSuggestion {
    style: EncounterStyle;
    style_label: string;
    difficulty: EncounterDifficulty;
    total_xp: number;
    /** Percentage of the XP budget */
    budget_used: number;
    monsters: SuggestedMonster[];
}

export interface EncounterRating {
    budgets: EncounterBudgets;
    total_xp: number;
    difficulty: EncounterRatingLevel | null;
    /** How many monsters have no known challenge rating */
    unrated: number;
    /** Challenge ratings above the party's level */
    above_level: string[];
    many_monsters: boolean;
}

export interface PlannedMonster {
    enemy_id: number;
    count: number;
    name: string;
    challenge_rating: string;
    creature_type: string;
}

/** What a player fills in on the planner page */
export interface PlanDraft {
    name: string;
    notes: string;
    /** Ids of saved characters */
    heroes: number[];
    /** Levels of heroes that aren't saved characters */
    extra_levels: number[];
    monsters: PlannedMonster[];
}

export interface EncounterPlan extends PlanDraft {
    id: number;
    /** The level of each hero */
    party: number[];
    difficulty: EncounterRatingLevel | null;
    updated_at: string;
}
