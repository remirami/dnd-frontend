export interface CharacterRace {
    id: number;
    name: string;
    name_display?: string;
    size?: string;
    speed?: number;
}

export interface CharacterClass {
    id: number;
    name: string;
    name_display?: string;
    hit_dice?: string;
}

export interface CharacterStats {
    id: number;
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
    // Effective Ability Scores (with magic items / overrides)
    effective_strength?: number;
    effective_dexterity?: number;
    effective_constitution?: number;
    effective_intelligence?: number;
    effective_wisdom?: number;
    effective_charisma?: number;
    hit_points: number;
    max_hit_points: number;
    effective_max_hit_points?: number;
    temporary_hit_points?: number;
    armor_class: number;
    speed: number;
    initiative: number;
    // Ability Modifiers
    strength_modifier?: number;
    dexterity_modifier?: number;
    constitution_modifier?: number;
    intelligence_modifier?: number;
    wisdom_modifier?: number;
    charisma_modifier?: number;
    spell_save_dc?: number;
    spell_attack_bonus?: number;
    // Resource Management
    spell_slots?: Record<string, number>;
    expended_spell_slots?: Record<string, number>;
    hit_dice_used?: number;
    hit_dice_total?: string;
    ki_points_max?: number;
    ki_points_current?: number;
    ki_points_used?: number;
    martial_arts_die?: string;
    exhaustion_level?: number;
}

export interface ClassLevel {
    class_id: number;
    class_name: string;
    level: number;
    subclass?: string | null;
}

export interface Character {
    id: number;
    name: string;
    race: CharacterRace;
    character_class: CharacterClass;
    level: number;
    experience_points: number;
    ruleset_version?: string;
    stats?: CharacterStats;
    background?: any;
    alignment?: string;

    // Aesthetic/RP
    description?: string;
    backstory?: string;
    bonds?: string;
    flaws?: string;
    ideals?: string;
    notes?: string;

    gold_pieces?: number;
    silver_pieces?: number;
    copper_pieces?: number;
    electrum_pieces?: number;
    platinum_pieces?: number;

    user: number;
    created_at: string;
    character_items?: CharacterItem[];
    spells?: CharacterSpell[];
    proficiencies?: CharacterProficiency[];
    features?: CharacterFeature[];
    character_feats?: CharacterFeat[];
    pending_asi_levels?: number[];
    pending_spell_choices?: {
        count: number;
        max_level: number;
        source: string;
        type: string;
    } | null;
    subclass?: string;
    pending_subclass_selection?: boolean;
    pending_language_choices?: number;
    class_levels?: ClassLevel[];

    // Computed props
    proficiency_bonus?: number;
    skills?: Record<string, Skill>;
    saving_throws?: Record<string, SavingThrow>;
}

export interface Skill {
    ability: string;
    modifier: number;
    proficient: boolean;
    expertise: boolean;
    bonus: number;
}

export interface SavingThrow {
    modifier: number;
    proficient: boolean;
    bonus: number;
}

export interface Subclass {
    name: string;
    description: string;
}

export interface Feat {
    id: number;
    name: string;
    description: string;
    strength_requirement: number;
    dexterity_requirement: number;
    constitution_requirement: number;
    intelligence_requirement: number;
    wisdom_requirement: number;
    charisma_requirement: number;
    minimum_level: number;
    proficiency_requirements: string;
    ability_score_increase?: string;
    source: string;
    category?: string;
    is_eligible?: boolean;
    reason_if_not?: string | null;
}

export interface CharacterFeat {
    id: number;
    feat: Feat;
    level_taken: number;
    taken_at: string;
}

export interface CharacterItem {
    id: number;
    item_details: {
        id: number;
        name: string;
        description: string;
        weight: number;
        rarity: string;
        cost?: string;
        requires_attunement?: boolean;
        category: any;
        properties: any[];
        // Weapon specific
        weapon_type_display?: string;
        damage_dice?: string;
        two_handed_damage_dice?: string;
        damage_type?: string;
        properties_display?: string[];
        two_handed?: boolean;
        light?: boolean;
        mastery_property?: string;
        // Armor specific
        armor_type_display?: string;
        base_ac?: number;
        ac_bonus?: number;
        // Consumable specific
        consumable_type_display?: string;
        // Magic item specific
        bonus_to_hit?: number;
        bonus_to_damage?: number;
        bonus_to_ac?: number;
        bonus_to_saves?: number;
        attunement_required?: boolean;
        charges?: number;
        charges_per_day?: number;
        spell_effect?: string;
        type_choices?: string[];
    };
    /** The damage type that it protects against, for items with `type_choices` */
    chosen_type?: string;
    /** For wands and other items with charges */
    charges_left?: number | null;
    /** For a stack of Spell Scrolls: the spells chosen for them so far */
    scroll_spells?: string[] | null;
    /** How many can be used now. Nets come back after the fight */
    at_hand?: number;
    quantity: number;
    is_equipped: boolean;
    is_attuned: boolean;
    equipment_slot?: string;
}

export interface CharacterSpell {
    id: number;
    spell_details?: {
        id: number;
        name: string;
        level: number;
        school: string;
        casting_time: string;
        range: string;
        components: string;
        duration: string;
        description: string;
        concentration?: boolean;
        ritual?: boolean;
    };
    name: string; // Legacy/Fallback
    level: number;
    school?: string;
    is_ritual?: boolean;
    description?: string;
    is_prepared: boolean;
    in_spellbook: boolean;
}

export interface CharacterProficiency {
    id: number;
    proficiency_type: string; // 'skill', 'tool', 'language', etc.
    proficiency_level: string; // 'proficient', 'expertise'
    skill_name?: string;
    item_name?: string;
    ability_score?: string;
    language?: any; // Assuming it returns a full object or ID, typically object in nested serializer
    source?: string;
}

export interface CharacterFeature {
    id: number;
    name: string;
    feature_type: string; // 'class', 'racial', 'background', 'feat'
    description: string;
    source?: string;
    options?: string[];
    selection?: string[];
    choice_limit?: number;
    option_descriptions?: Record<string, string>;
}

export interface CharacterCreateData {
    name: string;
    ruleset_version?: string;
    race_id: number;
    character_class_id: number;
    background_id?: number;
    alignment?: string;
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
}

export interface AbilityScores {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
}
