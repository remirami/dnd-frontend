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
    /** The class of each of those heroes */
    extra_classes: string[];
    monsters: PlannedMonster[];
}

export interface EncounterPlan extends PlanDraft {
    id: number;
    /** The level of each hero */
    party: number[];
    difficulty: EncounterRatingLevel | null;
    updated_at: string;
}

interface SimulatedSide {
    name: string;
    /** Average damage per turn. For monsters, that of one of them */
    damage: number | null;
    /** Percentage of attacks and spells that land */
    hit_chance: number | null;
    /** Average damage to each opponent, on turns spent on them. Null if they never were a target */
    damage_to: (number | null)[];
}

export interface SimulatedHero extends SimulatedSide {
    level: number;
    class: string;
    /** Not a saved character, but an average hero of this class and level */
    typical: boolean;
    /** Hit points per fight */
    taken: number;
    healed: number;
    /** Percentage of fights in which they go down */
    drops: number;
}

export interface SimulatedMonster extends SimulatedSide {
    count: number;
    rounds_up: number;
    /** Heroes taken out per fight, by all of them together */
    knockouts: number;
}

export interface SimulationReport {
    fights: number;
    /** Percentages */
    win_rate: number;
    margin: number;
    undecided: number;
    rounds: number;
    heroes: SimulatedHero[];
    monsters: SimulatedMonster[];
    remarks: string[];
}
