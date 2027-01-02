export interface CombatAction {
    id: number;
    action_type: string;
    action_type_display: string;
    actor: number;
    actor_name: string;
    target?: number;
    target_name?: string;
    attack_name?: string;
    attack_roll?: number;
    attack_modifier?: number;
    attack_total?: number;
    hit?: boolean;
    critical?: boolean;
    damage_amount?: number;
    healing_amount?: number;
    damage_type?: string | { id: number; name: string } | null;
    damage_type_name?: string | null;
    is_ai?: boolean;
    is_advantage?: boolean;
    is_disadvantage?: boolean;
    description: string;
    round_number: number;
    turn_number: number;
    timestamp: string;
}

// --- Character Sheet Types (nested in CombatParticipant.character) ---

export interface CharacterStats {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
    effective_strength?: number;
    effective_dexterity?: number;
    effective_constitution?: number;
    effective_intelligence?: number;
    effective_wisdom?: number;
    effective_charisma?: number;
    strength_modifier: number;
    dexterity_modifier: number;
    constitution_modifier: number;
    intelligence_modifier: number;
    wisdom_modifier: number;
    charisma_modifier: number;
    hit_points: number;
    max_hit_points: number;
    effective_max_hit_points?: number;
    armor_class: number;
    speed: number;
    initiative: number;
    spell_save_dc?: number | null;
    spell_attack_bonus?: number | null;
    spell_slots: Record<string, number>;       // e.g. { "1": 4, "2": 3 }
    expended_spell_slots: Record<string, number>;
    martial_arts_die?: string;
    ki_points_max?: number;
    ki_points_current?: number;
    sorcery_points_max?: number;
    sorcery_points_current?: number;
    created_spell_slots?: Record<string, number>;
    exhaustion_level?: number;
}

export interface CharacterItemDetails {
    id: number;
    name: string;
    description: string;
    weight: number;
    rarity: string;
    category: string;
    properties: string[];
    // Weapon fields (present when item is a weapon)
    weapon_type?: string;
    weapon_type_display?: string;
    damage_dice?: string;
    damage_type?: string;
    damage_type_id?: number;
    finesse?: boolean;
    thrown?: boolean;
    two_handed?: boolean;
    heavy?: boolean;
    light?: boolean;
    reach?: boolean;
    ammunition?: boolean;
    range_normal?: number;
    range_long?: number;
    versatile_damage?: string;
    mastery_property?: string;
    // Magic item fields
    bonus_to_hit?: number;
    bonus_to_damage?: number;
    bonus_to_ac?: number;
    bonus_to_saves?: number;
    attunement_required?: boolean;
    charges?: number;
    charges_per_day?: number;
    spell_effect?: string;
}

export interface CharacterItem {
    id: number;
    character: number;
    item: number;
    item_id: number;
    quantity: number;
    is_equipped: boolean;
    equipment_slot: string;
    notes: string;
    item_details: CharacterItemDetails | null;
}

type SaveAbility = "DEX" | "CON" | "WIS" | "STR" | "INT" | "CHA";

/** What an SRD 5.2 spell does in combat. The backend uses the same data. */
export interface SpellMechanics {
    damage?: string;
    damage_type?: string;
    damage_types?: string[]; // the caster chooses, unless random_damage_type
    random_damage_type?: boolean;
    choices?: Array<{ value: string; label: string }>; // such as what a curse does
    damage2?: string;
    damage2_type?: string;
    upcast_dice?: number;
    upcast_dice2?: number;
    save_type?: SaveAbility;
    half_on_save?: boolean;
    attack?: "ranged" | "melee";
    condition?: string;
    healing?: string;
    healing_adds_modifier?: boolean;
    upcast_healing?: number;
    upcast_healing_dice?: number;
    area?: { shape: "sphere" | "cone" | "line" | "cube" | "cylinder" | "emanation" | "wall"; size: number };
    burst?: string;
    burst_type?: string;
    burst_save?: SaveAbility;
    burst_upcast_dice?: number;
    after_hit?: "melee" | "weapon";
    target_range?: string;
}

export interface CharacterSpellDetails {
    id: number;
    name: string;
    slug: string;
    level: number;
    level_display: string;
    school: string;
    school_display: string;
    casting_time: string;
    range: string;
    concentration: boolean;
    ritual: boolean;
    description?: string;
    higher_level?: string;
    duration?: string;
    mechanics?: SpellMechanics | null;
    damage_progression?: Array<{
        spell_slot_level: number;
        damage_dice: string;
        damage_type_name?: string;
    }>;
}

/** A spell that a wand, staff or other magic item casts */
export interface ItemSpell {
    item_id: number;
    item: string;
    charges: number;
    max_charges: number;
    /** It can be destroyed when its last charge is spent */
    can_break: boolean;
    name: string;
    level: number;
    /** The charges that it takes at each level */
    costs: Record<number, number>;
    once_a_day: boolean;
    /** It was cast today, and works once a day */
    used: boolean;
    save_dc: number;
    /** The item's own bonus, if it doesn't use the caster's */
    attack_bonus: number | null;
    /** The size of the area, if it isn't that of the spell */
    area_size: number | null;
    /** How many feet away it can be aimed, if that isn't the spell's range */
    reach?: number | null;
    /** For Spell Scrolls: how many there are with this spell */
    scrolls?: number | null;
    /** For a spell that's too difficult for the reader: the DC of the ability check to cast it */
    check_dc?: number | null;
    spell_details: CharacterSpellDetails | null;
}

export interface CharacterSpell {
    id: number;
    /** Set for a spell that's cast from an item */
    from_item?: ItemSpell;
    character: number;
    spell?: number | null;
    name: string;
    level: number;
    level_display: string;
    school: string;
    is_prepared: boolean;
    is_ritual: boolean;
    description?: string | null;
    range?: string | null;
    spell_details: CharacterSpellDetails | null;
}

export interface CharacterData {
    id: number;
    name: string;
    level: number;
    ruleset_version?: string;
    proficiency_bonus: number;
    character_class?: { id: number; name: string } | null;
    class_name?: string;
    race?: { id: number; name: string; size?: string } | null;
    race_name?: string;
    stats: CharacterStats;
    character_items: CharacterItem[];
    spells: CharacterSpell[];
    features?: Array<{ id: number; name: string; feature_type: string; description: string; source?: string }>;
    saving_throws: Record<string, { modifier: number; proficient: boolean; bonus: number }>;
    skills: Record<string, { modifier: number; proficient: boolean; bonus: number }>;
}

export interface EnemyAbilityScore {
    score: number;
    modifier: number;
}

export interface EnemyStatBlock {
    ability_scores: {
        strength: EnemyAbilityScore;
        dexterity: EnemyAbilityScore;
        constitution: EnemyAbilityScore;
        intelligence: EnemyAbilityScore;
        wisdom: EnemyAbilityScore;
        charisma: EnemyAbilityScore;
    };
    saving_throws: {
        str: number | null;
        dex: number | null;
        con: number | null;
        int: number | null;
        wis: number | null;
        cha: number | null;
    };
    speed: string | null;
    proficiency_bonus: number | null;
    senses: {
        darkvision: string | null;
        blindsight: string | null;
        tremorsense: string | null;
        truesight: string | null;
        passive_perception: number | null;
    };
    size?: string;
    size_display?: string;
}

export interface EnemyAttackInfo {
    name: string;
    bonus: number;
    damage: string;
}

export interface EnemyAbilityInfo {
    name: string;
    description: string;
}

export interface EnemyResistanceInfo {
    damage_type: string;
    type: 'resistance' | 'immunity' | 'vulnerability';
}

export interface CombatParticipant {
    id: number;
    combat_session: number;
    participant_type: 'character' | 'enemy';
    character?: CharacterData | null;
    enemy?: number;
    encounter_enemy?: {
        enemy: number;
    };
    name: string;
    initiative: number;
    current_hp: number;
    max_hp: number;
    temp_hp?: number;
    /** A cloud of mist, from a Potion of Gaseous Form */
    is_gaseous?: boolean;
    /** Powers of equipped magic items that have a button */
    item_powers?: Array<{
        item_id: number;
        item: string;
        /** Which power of the item it is */
        key?: string;
        action?: "action" | "bonus action" | null;
        charges?: number | null;
        max_charges?: number | null;
        label: string;
        description: string;
        active: boolean;
        bonus_action: boolean;
        needs_target: boolean;
    }>;
    /** Spells of the wands and staffs in hand */
    item_spells?: ItemSpell[];
    /** What the wands and staffs in hand add to spell attacks */
    spell_attack_item_bonus?: number;
    armor_class: number;
    is_player: boolean;
    is_active: boolean;
    exhaustion_level?: number;
    conditions: Array<string | { id: number; name: string; description?: string }>;
    attacks_remaining: number;
    action_used?: boolean;
    bonus_action_used?: boolean;
    reaction_used?: boolean;
    lay_on_hands_pool?: number;
    max_lay_on_hands_pool?: number;
    is_paladin?: boolean;
    is_barbarian?: boolean;
    is_raging?: boolean;
    rage_uses_remaining?: number;
    max_rage_uses?: number;
    rage_damage_bonus?: number;
    reckless_attack_active?: boolean;
    has_reckless_attack?: boolean;
    is_fighter?: boolean;
    has_action_surge?: boolean;
    uses_srd_5_2?: boolean;
    class_actions?: ClassAction[];
    cunning_strikes?: Array<{ name: string; cost: number }>;
    cunning_strike_limit?: number;
    brutal_strikes?: Array<{ name: string }>;
    brutal_strike_limit?: number;
    /** A spell they concentrate on and can use again without another slot, such as Call Lightning */
    repeatable_spell?: {
        spell: string;
        level: number;
        round: number;
        /** What using it again takes, and whether that is possible this turn */
        cost?: "action" | "bonus" | "free";
        ready?: boolean;
    } | null;
    can_overchannel?: boolean;
    overchannel_used?: number;
    second_wind_used?: boolean;
    second_wind_remaining?: number;
    second_wind_max?: number;
    action_surge_used?: boolean;
    action_surge_available?: boolean;
    character_level?: number;
    level?: number;
    is_rogue?: boolean;
    cunning_action_available?: boolean;
    has_sneak_attack?: boolean;
    sneak_attack_dice?: string;
    sneak_attack_used_this_turn?: boolean;
    has_uncanny_dodge?: boolean;
    has_divine_smite?: boolean;
    channel_divinity_remaining?: number;
    channel_divinity_max?: number;
    is_cleric?: boolean;
    can_turn_undead?: boolean;
    destroy_undead_cr?: number | null;
    sear_undead_dice?: string | null;
    can_turn_the_unholy?: boolean;
    known_metamagic?: string[] | null;
    twinned_spells?: string[] | null;
    is_monk?: boolean;
    ki_pool_remaining?: number;
    ki_pool_max?: number;
    martial_arts_die?: string;
    can_flurry_of_blows?: boolean;
    can_patient_defense?: boolean;
    can_step_of_the_wind?: boolean;
    can_stunning_strike?: boolean;
    is_bard?: boolean;
    bardic_inspiration_remaining?: number;
    bardic_inspiration_max?: number;
    bardic_inspiration_die?: string;
    is_druid?: boolean;
    wild_shape_remaining?: number;
    wild_shape_max?: number;
    is_wild_shaped?: boolean;
    wild_shape_beast?: string | null;
    is_wizard?: boolean;
    has_arcane_recovery?: boolean;
    arcane_recovery_used?: boolean;
    arcane_recovery_max_levels?: number;
    is_sorcerer?: boolean;
    sorcery_points_max?: number;
    sorcery_points_current?: number;
    has_font_of_magic?: boolean;
    has_metamagic?: boolean;
    created_spell_slots?: Record<string, number>;
    size?: string;
    size_display?: string;
    creature_type?: string;
    alignment?: string;
    challenge_rating?: string | number;
    race_name?: string;
    has_lucky_trait?: boolean;
    has_halfling_nimbleness?: boolean;
    has_relentless_endurance?: boolean;
    relentless_endurance_used?: boolean;
    has_fey_ancestry?: boolean;
    has_brave_trait?: boolean;
    has_gnome_cunning?: boolean;
    has_dwarven_resilience?: boolean;
    has_hellish_resistance?: boolean;
    feature_uses?: Record<string, any>;
    is_grappling?: boolean;
    grappled_by_id?: number | null;
    grappled_by_name?: string | null;
    grappling_target_id?: number | null;
    has_grappler_feat?: boolean;
    is_pinned?: boolean;
    death_save_status?: {
        successes: number;
        failures: number;
        is_stable: boolean;
        is_dead: boolean;
    };
    equipped_items?: {
        weapon?: { name: string; damage_dice: string } | null;
        armor?: { name: string; base_ac: number } | null;
        shield?: { name: string; ac_bonus: number } | null;
    };
    equipped_gear?: Array<{
        id: number;
        name: string;
        slot: string;
        is_shield?: boolean;
        rarity: string;
        description?: string;
        is_attuned?: boolean;
        damage_dice?: string;
        damage_type?: string;
        weapon_type_display?: string;
        armor_type_display?: string;
        base_ac?: number;
        ac_bonus?: number;
    }>;
    effective_ac?: number;
    cover?: {
        type: string;
        bonus: number;
        source: string;
        col?: number;
        row?: number;
        description?: string;
    } | null;

    // Enemy stat block (only present for enemy participants)
    /** The monster in the bestiary */
    enemy_id?: number;
    enemy_stats?: EnemyStatBlock;
    enemy_attacks?: EnemyAttackInfo[];
    enemy_abilities?: EnemyAbilityInfo[];
    enemy_resistances?: EnemyResistanceInfo[];
    enemy_actions?: any[];
    multiattack?: {
        description: string;
        action_count: number;
        sequence: Array<{ action_name: string; count: number }>;
    } | null;
    enemy_traits?: Array<{
        name: string;
        description: string;
        trait_type: string;
    }>;
    recharge_state?: Record<string, boolean>;
    // 5E Tactical Grid & Movement fields
    position_x?: number;
    position_y?: number;
    speed?: number;
    movement_used?: number;
    movement_remaining?: number;
    is_disengaged?: boolean;
    is_dodging?: boolean;
    dashed_this_turn?: boolean;
    // Size & 3D Aerial mechanics
    size_dimensions?: { tiles: number; feet: number; name: string };
    occupied_cells?: Array<[number, number]>;
    altitude?: number;
    is_flying?: boolean;
    fly_speed?: number;
    has_hover?: boolean;
    can_fly?: boolean;
    // Summoning & Persistent Minion / Token Spells
    is_summon?: boolean;
    is_spell_object?: boolean;
    summon_details?: {
        summon_type: string;
        summoned_by: number;
        caster_name?: string;
        spell_name?: string;
        remaining_rounds?: number;
        duration_rounds?: number;
        requires_concentration?: boolean;
        speed?: number;
        damage_formula?: string;
        damage_type?: string;
        attacks?: any[];
        is_bonus_action_command?: boolean;
    };
}

export interface EnvironmentalEffect {
    id: number;
    combat_session: number;
    effect_type: string;
    effect_type_display?: string;
    terrain_type?: string | null;
    weather_type?: string | null;
    lighting_type?: string | null;
    hazard_type?: string | null;
    cover_area_x?: number | null;
    cover_area_y?: number | null;
    cover_area_radius?: number | null;
    lighting_area_x?: number | null;
    lighting_area_y?: number | null;
    lighting_area_radius?: number | null;
    hazard_area_x?: number | null;
    hazard_area_y?: number | null;
    hazard_area_radius?: number | null;
    description?: string;
    is_active?: boolean;
    /** The lasting spell behind it. Gust of Wind blows `toward` a direction. A wall faces it, and has a length */
    spell?: { name?: string; toward?: [number, number]; wall?: number } | null;
}

export interface CombatSession {
    id: number;
    campaign?: number;
    encounter?: number;
    current_turn_index: number;
    current_round: number;
    is_active: boolean;
    status_display: string;
    started_at?: string;
    ended_at?: string;
    participants: CombatParticipant[];
    actions?: CombatAction[];
    environmental_effects?: EnvironmentalEffect[];
    current_participant?: CombatParticipant;
    status?: string;
    gauntlet_run?: {
        id: number;
        name: string;
        theme: string;
        current_wave: number;
        max_waves: number;
        status: string;
        score: number;
        is_endless?: boolean;
    } | null;
}

export interface CombatLogEntry {
    id: number;
    timestamp: string;
    message: string;
    action_type: 'damage' | 'healing' | 'turn' | 'status' | 'other';
}

export interface DamagePayload {
    participant_id: number;
    amount: number;
    damage_type?: string;
}

export interface HealingPayload {
    participant_id: number;
    amount: number;
}

export interface AIActionResult {
    type: 'attack' | 'skip' | 'move' | 'special_action';
    attacker?: string;
    attacker_id?: number;
    target?: string;
    target_id?: number;
    attack_name?: string;
    roll?: number;
    attack_bonus?: number;
    attack_total?: number;
    target_ac?: number;
    hit?: boolean;
    critical?: boolean;
    fumble?: boolean;
    damage?: number;
    damage_type?: string;
    target_hp_before?: number;
    target_hp_after?: number;
    target_killed?: boolean;
    message?: string;
    // Move action fields (returned by AI movement)
    from_x?: number;
    from_y?: number;
    to_x?: number;
    to_y?: number;
    distance?: number;
    // Advantage/disadvantage flags
    pack_tactics?: boolean;
    is_advantage?: boolean;
    is_disadvantage?: boolean;
    condition_applied?: string | { name: string };
}

export interface AITurnResponse {
    message: string;
    actor: string;
    actor_id: number;
    actions: AIActionResult[];
    next_turn?: string;
    session: CombatSession;
}

export interface AutoEnemyTurnsResponse {
    message: string;
    turns_resolved: number;
    enemy_turns: {
        actor: string;
        actor_id: number;
        actions: AIActionResult[];
    }[];
    current_turn?: string;
    session: CombatSession;
}

/** A class feature that takes an action, as the backend offers it. */
export interface ClassAction {
    name: string;
    cost: "action" | "bonus action" | "no action";
    description: string;
    target: "self" | "any";
    modes: string[];
    /** null for features without a limited number of uses */
    uses: number | null;
    max_uses: number | null;
    available: boolean;
}

export interface AoETargetingConfig {
    spell?: CharacterSpell | null;
    spellLevel?: number;
    featureName?: string;
    featureAmount?: number;
    targetId?: number;
    isFeature?: boolean;
    origin?: 'caster' | 'target';
    targetFilter?: 'all' | 'enemies' | 'allies' | 'undead' | 'fiend_or_undead' | 'bloodied_allies';
    shape: 'sphere' | 'cone' | 'line' | 'cube' | 'cylinder' | 'wall';
    size: number;
    saveType?: string;
    saveDc?: number;
    damageFormula?: string;
    damageType?: string;
    chosenDamageType?: string;
    spellChoice?: string;
    overchannel?: boolean;
    isHealing?: boolean;
    halfOnSave?: boolean;
    requiresConcentration?: boolean;
    isBonusAction?: boolean;
    castingTime?: string;
    description?: string;
    onConfirm?: (targetIds: number[]) => Promise<void> | void;
}
