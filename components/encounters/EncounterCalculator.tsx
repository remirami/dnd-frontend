"use client";

import { useState } from "react";
import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";
import FantasyCard from "@/components/ui/FantasyCard";
import { encountersApi } from "@/lib/api/encounters";
import BudgetHint from "@/components/encounters/BudgetHint";
import MonsterHint from "@/components/encounters/MonsterHint";
import { LEVELS } from "@/components/encounters/DifficultyMeter";
import type { EncounterBudgets, EncounterDifficulty, EncounterStyle, EncounterSuggestion } from "@/lib/types/encounter";

const DIFFICULTIES: { value: EncounterDifficulty; label: string }[] = [
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
];
const STYLES: { value: EncounterStyle | ""; label: string }[] = [
    { value: "", label: "Surprise me" },
    { value: "boss", label: "One boss" },
    { value: "boss_and_helpers", label: "Boss with helpers" },
    { value: "group", label: "Small group" },
    { value: "horde", label: "Many monsters" },
];
const TYPES = ["aberration", "beast", "celestial", "construct", "dragon", "elemental", "fey", "fiend", "giant", "humanoid", "monstrosity", "ooze", "plant", "undead"];

const labelClass = "block font-lora text-[11px] text-[#d1cdb8]/60";
const selectClass = "px-3 py-1.5 bg-[#0e1017] border border-[#c5a059]/25 hover:border-[#c5a059]/50 focus:border-[#c5a059]/60 text-[#d1cdb8] font-lora text-xs rounded outline-none cursor-pointer";

interface EncounterCalculatorProps {
    /** The level of each hero */
    party: number[];
    /** What the button on a suggestion says */
    useLabel: string;
    onUse: (suggestion: EncounterSuggestion) => Promise<void>;
}

/** Suggests fights that suit a party, by the XP budgets of SRD 5.2. */
export default function EncounterCalculator({ party, useLabel, onUse }: EncounterCalculatorProps) {
    const [difficulty, setDifficulty] = useState<EncounterDifficulty>("moderate");
    const [style, setStyle] = useState<EncounterStyle | "">("");
    const [creatureType, setCreatureType] = useState("");
    const [result, setResult] = useState<{ choices: string; budgets: EncounterBudgets; suggestions: EncounterSuggestion[] } | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    // Suggestions for another party or difficulty would mislead
    const choices = JSON.stringify([[...party].sort(), difficulty, style, creatureType]);
    const suggestions = result?.choices === choices ? result.suggestions : null;

    const handleSuggest = async () => {
        setBusy(true);
        setError("");
        try {
            const { data } = await encountersApi.suggest({ party, difficulty, style, creature_type: creatureType });
            setResult({ choices, budgets: data.budgets, suggestions: data.suggestions });
        } catch {
            setError("Couldn't get suggestions. Please try again in a moment.");
        } finally {
            setBusy(false);
        }
    };

    const handleUse = async (suggestion: EncounterSuggestion) => {
        setBusy(true);
        try {
            await onUse(suggestion);
        } finally {
            setBusy(false);
        }
    };

    return (
        <FantasyCard className="p-0 overflow-hidden" glowOnHover={false}>
            <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#c5a059]/20 bg-[radial-gradient(ellipse_at_top_left,#1a1d29_0%,#181a21_100%)]">
                <Sparkles className="w-4 h-4 text-[#c5a059]" />
                <div>
                    <h2 className="font-cinzel-decorative text-sm font-bold text-[#c5a059] tracking-wide">Suggest an Encounter</h2>
                    <p className="font-lora text-[10px] text-[#d1cdb8]/50 mt-0.5">Monsters that suit your party, by the SRD 5.2 rules</p>
                </div>
            </div>

            <div className="px-5 py-4 space-y-4">
                {party.length === 0 ? (
                    <p className="font-lora text-sm text-[#d1cdb8]/50 italic">Pick your heroes first. The suggestions depend on their levels.</p>
                ) : (
                    <div className="flex flex-wrap items-end gap-x-3 gap-y-3">
                        <div className="space-y-1">
                            <span aria-hidden="true" className={labelClass}>Difficulty</span>
                            <div className="flex w-fit rounded border border-[#c5a059]/30 overflow-hidden" role="group" aria-label="Difficulty">
                                {DIFFICULTIES.map(({ value, label }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={difficulty === value}
                                        onClick={() => setDifficulty(value)}
                                        className={`px-3 py-1.5 font-lora text-xs font-semibold cursor-pointer transition-colors ${
                                            difficulty === value ? "bg-[#c5a059] text-[#0c0d12]" : "bg-[#0e1017] text-[#d1cdb8]/70 hover:text-[#c5a059]"
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <label className="space-y-1">
                            <span className={labelClass}>Style</span>
                            <select value={style} onChange={(e) => setStyle(e.target.value as EncounterStyle | "")} className={selectClass}>
                                {STYLES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </label>
                        <label className="space-y-1">
                            <span className={labelClass}>Monster type</span>
                            <select value={creatureType} onChange={(e) => setCreatureType(e.target.value)} className={selectClass}>
                                <option value="">Any monster type</option>
                                {TYPES.map((type) => <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>)}
                            </select>
                        </label>
                        <button
                            type="button"
                            onClick={handleSuggest}
                            disabled={busy}
                            className="ml-auto flex items-center gap-1.5 px-4 py-1.5 rounded border border-[#c5a059] bg-[#c5a059]/15 text-[#c5a059] hover:bg-[#c5a059]/30 font-lora text-xs font-bold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-wait"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} />
                            {suggestions ? "New suggestions" : "Suggest fights"}
                        </button>
                        <p className="basis-full font-lora text-xs text-[#d1cdb8]/70">
                            <strong className={LEVELS[difficulty].text}>{LEVELS[difficulty].label}:</strong> {LEVELS[difficulty].hint}.
                        </p>
                    </div>
                )}

                {error && <p role="alert" className="font-lora text-sm text-[#e57373]">{error}</p>}

                {party.length > 0 && suggestions?.length === 0 && (
                    <p className="font-lora text-sm text-[#d1cdb8]/70">
                        No official monsters fit these choices. Try another style, difficulty or monster type.
                    </p>
                )}

                {party.length > 0 && !!suggestions?.length && (
                    <ul className="space-y-2" aria-label="Suggested encounters">
                        {suggestions.map((suggestion) => (
                            <li
                                key={suggestion.monsters.map((m) => `${m.count}-${m.enemy_id}`).join("+")}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-[#c5a059]/20 bg-[#0c0d12]/60"
                            >
                                <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                        {suggestion.monsters.map((monster) => (
                                            <span key={monster.enemy_id} className="font-lora text-sm font-semibold text-[#d1cdb8]">
                                                {monster.count} × <MonsterHint id={monster.enemy_id} name={monster.name} />{" "}
                                                <span className="font-fira-sans text-[11px] font-normal text-[#c5a059]/70">CR {monster.challenge_rating}</span>
                                            </span>
                                        ))}
                                    </div>
                                    <p className="font-fira-sans text-[11px] text-[#d1cdb8]/50">
                                        {suggestion.style_label} · {suggestion.total_xp.toLocaleString("en-US")} XP · {" "}
                                        <BudgetHint
                                            budgets={result!.budgets}
                                            summary={`This fight uses ${suggestion.budget_used}% of the ${DIFFICULTIES.find((d) => d.value === suggestion.difficulty)?.label} budget. Closer to 100% is harder.`}
                                        >
                                            {suggestion.budget_used}% of the budget
                                        </BudgetHint>
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 empty:hidden">
                                        {suggestion.monsters.some((m) => m.above_level) && (
                                            <span title="One of its actions may take out a hero" className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-orange-500/40 bg-orange-950/40 text-orange-300 font-fira-sans text-[10px]">
                                                <AlertTriangle className="w-3 h-3" /> Above your level
                                            </span>
                                        )}
                                        {suggestion.monsters.some((m) => m.dangerous_spells) && (
                                            <span title="It casts spells that can turn a fight, so it may be harder than its rating" className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-purple-500/40 bg-purple-950/40 text-purple-300 font-fira-sans text-[10px]">
                                                <AlertTriangle className="w-3 h-3" /> Dangerous spells
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleUse(suggestion)}
                                    disabled={busy}
                                    className="shrink-0 px-3 py-1.5 rounded border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#c5a059] hover:bg-[#c5a059]/25 font-lora text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-wait"
                                >
                                    {useLabel}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </FantasyCard>
    );
}
