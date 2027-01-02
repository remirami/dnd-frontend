import apiClient from './client';
import type { CombatSession, CombatParticipant, DamagePayload, HealingPayload, AITurnResponse, AutoEnemyTurnsResponse } from '@/lib/types/combat';

export const combatApi = {
    // Get all combat sessions
    getAll: () => apiClient.get<CombatSession[]>('/combat/sessions/'),

    // Get a specific combat session
    getById: (id: number) => apiClient.get<CombatSession>(`/combat/sessions/${id}/`),

    // Create a new combat session
    create: (data: { campaign?: number; encounter?: number; auto_delete_oldest?: boolean }) =>
        apiClient.post<CombatSession>('/combat/sessions/', data),

    // Start combat
    start: (id: number) => apiClient.post<CombatSession>(`/combat/sessions/${id}/start/`),

    // Advance to next turn
    nextTurn: (id: number) => apiClient.post<{ message: string; session: CombatSession }>(`/combat/sessions/${id}/next_turn/`),

    // Apply damage to a participant
    applyDamage: (participantId: number, data: { amount: number; source_id?: number; damage_type?: number }) =>
        apiClient.post(`/combat/participants/${participantId}/damage/`, data),

    // Apply healing to a participant
    applyHealing: (participantId: number, data: { amount: number; source_id?: number }) =>
        apiClient.post(`/combat/participants/${participantId}/heal/`, data),

    // End combat
    end: (id: number) => apiClient.post<CombatSession>(`/combat/sessions/${id}/end/`),

    // Delete combat session
    delete: (id: number) => apiClient.delete(`/combat/sessions/${id}/`),

    // Add participant to combat
    addParticipant: (id: number, data: { participant_type: 'character' | 'enemy'; character_id?: number; enemy_id?: number; enemy_name?: string }) =>
        apiClient.post<{ message: string; participant: CombatParticipant; session: CombatSession }>(`/combat/sessions/${id}/add_participant/`, data),

    // Fight these monsters instead of the ones picked so far, before the combat starts
    setEnemies: (id: number, enemies: { enemy_id: number; count: number }[]) =>
        apiClient.post<{ session: CombatSession }>(`/combat/sessions/${id}/set_enemies/`, { enemies }),

    // Remove participant from combat
    removeParticipant: (id: number, data: { participant_id?: number; character_id?: number }) =>
        apiClient.post<{ message: string; session: CombatSession }>(`/combat/sessions/${id}/remove_participant/`, data),

    // Roll initiative for participants (auto-rolls for those without manual overrides)
    rollInitiative: (id: number, overrides?: Record<number, number>) =>
        apiClient.post<CombatSession>(`/combat/sessions/${id}/roll_initiative/`, overrides ? { overrides } : {}),

    // Make an attack
    attack: (sessionId: number, data: {
        attacker_id: number;
        target_id: number;
        attack_name: string;
        attack_bonus: number;
        advantage?: boolean;
        disadvantage?: boolean;
        dm_override?: boolean;
        inspiration?: boolean;
        is_ranged?: boolean;
        weapon_slot?: string;
        smite_slot_level?: number;
        use_divine_smite?: boolean;
        use_sneak_attack?: boolean;
        use_bardic_inspiration?: boolean;
        cleave_target_id?: number;
        power_attack?: boolean;
        cunning_strike?: string[];
        brutal_strike?: string[];
    }) =>
        apiClient.post<any>(`/combat/sessions/${sessionId}/attack/`, data),

    // Cast a spell
    castSpell: (sessionId: number, data: {
        caster_id: number;
        /** The wand or other item that it's cast from */
        item_id?: number;
        target_id?: number | null;
        target_ids?: number[];
        /** The middle of the aimed area, in feet */
        area_x?: number;
        area_y?: number;
        spell_name: string;
        spell_level?: number;
        save_type?: string;
        save_dc?: number;
        damage_string?: string;
        damage_type?: number;
        damage_type_name?: string;
        is_healing?: boolean;
        is_ritual?: boolean;
        requires_concentration?: boolean;
        is_bonus_action?: boolean;
        casting_time?: string;
        half_on_save?: boolean;
        metamagic?: string;
        twinned_target_id?: number;
        careful_target_ids?: number[];
        spell_choice?: string;
        overchannel?: boolean;
    }) =>
        apiClient.post<{
            /** Counterspell stopped it, or a scroll was too difficult */
            countered?: boolean;
            fizzled?: boolean;
            message: string;
            spell_name: string;
            spell_level?: number;
            is_bonus_action?: boolean;
            target?: string;
            target_id?: number;
            target_hp?: number;
            target_results?: Array<{
                target_id: number;
                target_name: string;
                target_hp: number;
                save_roll?: number;
                save_total?: number;
                save_success?: boolean;
                damage: number;
                healing?: number;
                condition_applied?: string | null;
            }>;
            is_healing?: boolean;
            healing_amount?: number;
            save_type?: string;
            save_dc?: number;
            save_roll?: number;
            save_total?: number;
            save_success?: boolean;
            hit?: boolean | null; // null for spells without an attack roll
            critical?: boolean;
            damage?: number;
            condition_applied?: string | null;
            concentration_started?: boolean;
            action: any;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/cast_spell/`, data),

    endGaseousForm: (sessionId: number, participantId: number) =>
        apiClient.post<{ message: string }>(`/combat/sessions/${sessionId}/end_gaseous_form/`, { participant_id: participantId }),

    // The power of an equipped magic item, such as lighting a Flame Tongue
    useItemPower: (sessionId: number, participantId: number, itemId: number, targetId?: number, power?: string) =>
        apiClient.post<{ message: string }>(`/combat/sessions/${sessionId}/use_item_power/`, {
            participant_id: participantId, item_id: itemId, target_id: targetId, power,
        }),

    // Drink a potion, or give it to an ally: a Bonus Action
    useItem: (sessionId: number, data: {
        participant_id: number;
        target_id?: number;
        item_name?: string;
    }) =>
        apiClient.post<{
            message: string;
            heal_amount: number;
            actual_healed: number;
            target_hp: number;
            action: any;
        }>(`/combat/sessions/${sessionId}/use_item/`, data),

    // Use class feature / trait (Lay on Hands, Second Wind, Rage, Action Surge, etc.)
    useFeature: (sessionId: number, data: {
        participant_id: number;
        target_id?: number;
        feature_name: string;
        amount?: number;
        cure_poison?: boolean;
        end_rage?: boolean;
        subaction?: string;
        [key: string]: any;
    }) =>
        apiClient.post<{
            message: string;
            healed_amount?: number;
            actual_healed?: number;
            remaining_pool?: number;
            target_hp?: number;
            action: any;
            [key: string]: any;
        }>(`/combat/sessions/${sessionId}/use_feature/`, data),

    // AI: Resolve current enemy's turn
    aiTurn: (sessionId: number) =>
        apiClient.post<AITurnResponse>(`/combat/sessions/${sessionId}/ai_turn/`),

    // AI: Resolve all consecutive enemy turns
    autoEnemyTurns: (sessionId: number) =>
        apiClient.post<AutoEnemyTurnsResponse>(`/combat/sessions/${sessionId}/auto_enemy_turns/`),

    // 5E Tactical Grid Movement
    move: (sessionId: number, data: { participant_id: number; target_x: number; target_y: number }) =>
        apiClient.post<{
            message: string;
            distance_ft: number;
            target_x: number;
            target_y: number;
            participant: any;
            opportunity_attacks?: Array<{
                reactor_name: string;
                attack_roll: number;
                hit: boolean;
                damage: number;
                target_hp_after: number;
            }>;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/move/`, data),

    dash: (sessionId: number, data: { participant_id: number; bonus_action?: boolean }) =>
        apiClient.post<{
            message: string;
            speed_added: number;
            total_speed: number;
            movement_remaining: number;
            participant: any;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/dash/`, data),

    disengage: (sessionId: number, data: { participant_id: number; bonus_action?: boolean }) =>
        apiClient.post<{
            message: string;
            participant: any;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/disengage/`, data),

    dodge: (sessionId: number, data: { participant_id: number; bonus_action?: boolean }) =>
        apiClient.post<{
            message: string;
            participant: any;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/dodge/`, data),

    setAltitude: (sessionId: number, data: { participant_id: number; altitude: number }) =>
        apiClient.post<{
            message: string;
            participant: any;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/set_altitude/`, data),

    grapple: (sessionId: number, data: { grappler_id: number; target_id: number }) =>
        apiClient.post<{
            success: boolean;
            message: string;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/grapple/`, data),

    escapeGrapple: (sessionId: number, data: { participant_id: number }) =>
        apiClient.post<{
            success: boolean;
            message: string;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/escape_grapple/`, data),

    releaseGrapple: (sessionId: number, data: { grappler_id: number }) =>
        apiClient.post<{
            success: boolean;
            message: string;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/release_grapple/`, data),

    pin: (sessionId: number, data: { grappler_id: number; target_id?: number }) =>
        apiClient.post<{
            success: boolean;
            message: string;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/pin/`, data),

    // Font of Magic (Sorcery Points <-> Spell Slots)
    fontOfMagic: (sessionId: number, data: {
        participant_id: number;
        action_type: 'convert_slot' | 'create_slot';
        slot_level: number;
    }) =>
        apiClient.post<{
            message: string;
            sorcery_points_current: number;
            sorcery_points_max: number;
            slot_level: number;
            session?: CombatSession;
        }>(`/combat/sessions/${sessionId}/font_of_magic/`, data),

    // Roll a death saving throw for an unconscious character at 0 HP
    deathSave: (sessionId: number, data: { participant_id: number; roll?: number }) =>
        apiClient.post<{
            message: string;
            success: boolean;
            is_stable: boolean;
            is_dead: boolean;
            roll: number;
            participant: CombatParticipant;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/death_save/`, data),

    // Stabilize an unconscious dying ally (DC 10 Medicine check or Healer's Kit)
    stabilize: (sessionId: number, data: { healer_id: number; target_id: number; manual_roll?: number; use_healers_kit?: boolean; dm_override?: boolean }) =>
        apiClient.post<{
            success: boolean;
            used_healers_kit?: boolean;
            roll?: number;
            total?: number;
            dc?: number;
            message: string;
            healer: CombatParticipant;
            target: CombatParticipant;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/stabilize/`, data),

    // Command a summoned minion or persistent spell object (e.g. Spiritual Weapon, Flaming Sphere, Animate Dead)
    commandSummon: (sessionId: number, data: {
        caster_id: number;
        summon_id: number;
        command_type: 'attack' | 'move' | 'ram' | 'help' | 'dismiss';
        target_id?: number;
        destination_x?: number;
        destination_y?: number;
        attack_index?: number;
        manual_roll?: number;
        dm_override?: boolean;
    }) =>
        apiClient.post<{
            success: boolean;
            message: string;
            command_result: any;
            caster: CombatParticipant;
            summon: CombatParticipant;
            target?: CombatParticipant;
            session: CombatSession;
        }>(`/combat/sessions/${sessionId}/command_summon/`, data),
};

