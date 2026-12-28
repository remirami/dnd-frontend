import apiClient from './client';
import type { EncounterBudgets, EncounterDifficulty, EncounterRating, EncounterStyle, EncounterSuggestion } from '@/lib/types/encounter';

export const encountersApi = {
    // Suggest monsters for heroes of these levels
    suggest: (data: { party: number[]; difficulty: EncounterDifficulty; style?: EncounterStyle | ''; creature_type?: string }) =>
        apiClient.post<{ budgets: EncounterBudgets; suggestions: EncounterSuggestion[] }>('/encounters/suggest/', data),

    // How hard a fight is for heroes of these levels
    rate: (data: { party: number[]; challenge_ratings: string[] }) =>
        apiClient.post<EncounterRating>('/encounters/rate/', data),
};
