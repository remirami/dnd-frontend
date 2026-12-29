"use client";

import { useEffect, useState } from "react";
import BudgetHint from "@/components/encounters/BudgetHint";
import { encountersApi } from "@/lib/api/encounters";
import type { EncounterRating, EncounterRatingLevel } from "@/lib/types/encounter";

export const LEVELS: Record<EncounterRatingLevel, { label: string; hint: string; text: string; bar: string }> = {
    trivial: { label: "Trivial", hint: "Hardly a challenge", text: "text-slate-300", bar: "bg-slate-400" },
    low: { label: "Low", hint: "A scary moment or two, but the party should win", text: "text-emerald-400", bar: "bg-emerald-500" },
    moderate: { label: "Moderate", hint: "Could go badly without healing", text: "text-amber-300", bar: "bg-amber-400" },
    high: { label: "High", hint: "Could be lethal for one or more heroes", text: "text-orange-400", bar: "bg-orange-500" },
    beyond_high: { label: "Beyond High", hint: "More than the rules plan for. The party may well lose", text: "text-red-400", bar: "bg-red-500" },
};

interface DifficultyMeterProps {
    /** The level of each hero */
    party: number[];
    /** The challenge rating of each monster, or an empty string if it isn't known */
    challengeRatings: string[];
}

/** How hard a fight is, by the XP budgets of SRD 5.2. */
export default function DifficultyMeter({ party, challengeRatings }: DifficultyMeterProps) {
    const [result, setResult] = useState<{ key: string; rating: EncounterRating } | null>(null);
    const key = JSON.stringify([party, challengeRatings]);
    const isEmpty = party.length === 0 || challengeRatings.length === 0;

    useEffect(() => {
        const [levels, ratings] = JSON.parse(key) as [number[], string[]];
        if (levels.length === 0 || ratings.length === 0) return;
        let isCurrent = true;
        const timeout = setTimeout(() => {
            encountersApi.rate({ party: levels, challenge_ratings: ratings })
                .then(({ data }) => { if (isCurrent) setResult({ key, rating: data }); })
                .catch(() => { if (isCurrent) setResult(null); });
        }, 250);
        return () => { isCurrent = false; clearTimeout(timeout); };
    }, [key]);

    if (isEmpty || !result?.rating.difficulty) return null;
    const { rating } = result;
    const level = LEVELS[rating.difficulty!];
    const share = Math.min(100, (rating.total_xp / rating.budgets.high) * 100);
    const mark = (xp: number) => ({ left: `${(xp / rating.budgets.high) * 100}%` });

    return (
        <div className={`space-y-2 transition-opacity ${result.key === key ? "" : "opacity-60"}`} role="status" aria-label="Encounter difficulty">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-lora text-xs text-[#d1cdb8]/70">
                    Difficulty: <strong className={`font-cinzel text-sm ${level.text}`}>{level.label}</strong>
                    <span className="hidden sm:inline"> · {level.hint}</span>
                </span>
                <span className="font-fira-sans text-[11px] text-[#d1cdb8]/60">
                    <BudgetHint
                        budgets={rating.budgets}
                        summary={`These monsters cost ${rating.total_xp.toLocaleString("en-US")} XP. The bar is full at the High budget, and the lines mark Low and Moderate.`}
                    >
                        {rating.total_xp.toLocaleString("en-US")} / {rating.budgets.high.toLocaleString("en-US")} XP
                    </BudgetHint>
                </span>
            </div>
            <div className="relative h-2 rounded-full bg-[#0c0d12] border border-[#c5a059]/25">
                <div className={`h-full rounded-full transition-all duration-300 ${level.bar}`} style={{ width: `${share}%` }} />
                <span className="absolute -inset-y-0.5 w-px bg-[#c5a059]/70" style={mark(rating.budgets.low)} title="Low" />
                <span className="absolute -inset-y-0.5 w-px bg-[#c5a059]/70" style={mark(rating.budgets.moderate)} title="Moderate" />
            </div>
            {(rating.above_level.length > 0 || rating.many_monsters || rating.unrated > 0) && (
                <ul className="font-lora text-[11px] text-amber-300/90 space-y-0.5">
                    {rating.above_level.length > 0 && (
                        <li>⚠ CR {rating.above_level.join(" and ")} is above the party&apos;s level: one action may take out a hero.</li>
                    )}
                    {rating.many_monsters && <li>⚠ More than two monsters per hero: a lucky streak can hurt more than you expect.</li>}
                    {rating.unrated > 0 && <li>⚠ {rating.unrated} without a challenge rating, not counted.</li>}
                </ul>
            )}
        </div>
    );
}
