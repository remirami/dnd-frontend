import apiClient from './client';
import type { EncounterBudgets, EncounterDifficulty, EncounterPlan, EncounterRating, EncounterStyle, EncounterSuggestion, PlanDraft, SimulationReport } from '@/lib/types/encounter';

export const encountersApi = {
    // Suggest monsters for heroes of these levels
    suggest: (data: { party: number[]; difficulty: EncounterDifficulty; style?: EncounterStyle | ''; creature_type?: string }) =>
        apiClient.post<{ budgets: EncounterBudgets; suggestions: EncounterSuggestion[] }>('/encounters/suggest/', data),

    // How hard a fight is for heroes of these levels
    rate: (data: { party: number[]; challenge_ratings: string[] }) =>
        apiClient.post<EncounterRating>('/encounters/rate/', data),
};

// Fights that the player prepares on the planner page
export const plansApi = {
    getAll: () => apiClient.get<EncounterPlan[]>('/encounter-plans/'),

    save: (id: number | null, plan: PlanDraft) => id === null
        ? apiClient.post<EncounterPlan>('/encounter-plans/', plan)
        : apiClient.put<EncounterPlan>(`/encounter-plans/${id}/`, plan),

    delete: (id: number) => apiClient.delete(`/encounter-plans/${id}/`),

    // Set up a combat with these heroes and monsters
    start: ({ heroes, monsters }: PlanDraft, autoDeleteOldest = false) =>
        apiClient.post<{ session_id: number }>('/encounter-plans/start/', {
            heroes, monsters, auto_delete_oldest: autoDeleteOldest,
        }),

    // Play the fight many times with simplified rules
    simulate: ({ heroes, extra_levels, extra_classes, monsters }: PlanDraft) =>
        apiClient.post<SimulationReport>('/encounter-plans/simulate/', { heroes, extra_levels, extra_classes, monsters }),
};
