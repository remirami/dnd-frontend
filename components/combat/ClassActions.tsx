"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ClassAction, CombatParticipant } from "@/lib/types/combat";

interface ClassActionCardProps {
    action: ClassAction;
    actor: CombatParticipant;
    participants: CombatParticipant[];
    initialTargetId?: number | null;
    onUse: (name: string, targetId: number, mode?: string) => Promise<void>;
}

/** A class feature that takes an action, such as Divine Spark, as the backend describes it. */
export function ClassActionCard({ action, actor, participants, initialTargetId, onUse }: ClassActionCardProps) {
    const targets = participants.filter((p) => p.id !== actor.id && (p.is_active || p.participant_type === "character"));
    const [chosenId, setChosenId] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);
    const picksTarget = action.target === "any";
    const target =
        targets.find((p) => p.id === chosenId) ?? targets.find((p) => p.id === initialTargetId) ?? targets[0];
    const spent =
        (action.cost === "action" && (actor.action_used || actor.attacks_remaining <= 0)) ||
        (action.cost === "bonus action" && actor.bonus_action_used);
    const disabled = busy || !action.available || !!spent || (picksTarget && !target);

    const use = async (mode?: string) => {
        setBusy(true);
        try {
            await onUse(action.name, picksTarget && target ? target.id : actor.id, mode);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="p-3 rounded-lg bg-[#181a24] border border-[#c5a059]/40 flex flex-col justify-between gap-2">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <span className="font-cinzel text-xs font-bold text-[#e0bc75]">✨ {action.name}</span>
                    {action.max_uses !== null && (
                        <span className="text-[10px] text-[#d1cdb8]/70 font-fira-sans">
                            {action.uses}/{action.max_uses} left
                        </span>
                    )}
                </div>
                <p className="text-[10px] text-[#d1cdb8]/70 font-lora italic mt-1 leading-snug">{action.description}</p>
            </div>
            {picksTarget && (
                <select
                    aria-label={`${action.name} target`}
                    value={target?.id ?? ""}
                    onChange={(e) => setChosenId(Number(e.target.value))}
                    className="bg-[#0c0d12] text-amber-200 font-fira-sans text-xs px-1.5 py-1 rounded border border-[#c5a059]/40 outline-none cursor-pointer"
                >
                    {targets.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.name} ({p.current_hp}/{p.max_hp} HP)
                        </option>
                    ))}
                </select>
            )}
            <div className="flex flex-wrap gap-2">
                {(action.modes.length > 0 ? action.modes : [undefined]).map((mode) => (
                    <Button
                        key={mode ?? action.name}
                        size="sm"
                        disabled={disabled}
                        onClick={() => use(mode?.toLowerCase())}
                        className="h-7 flex-1 bg-[#c5a059] hover:bg-[#d8b56c] text-stone-950 font-cinzel font-bold text-xs cursor-pointer"
                    >
                        {!action.available ? "Expended" : (mode ?? `Use (${action.cost})`)}
                    </Button>
                ))}
            </div>
        </div>
    );
}

interface StrikeOptionsProps {
    label: string;
    options: Array<{ name: string; cost?: number }>;
    limit: number;
    /** The most Sneak Attack dice the effects can cost together. */
    budget?: number;
    selected: string[];
    onChange: (selected: string[]) => void;
}

/** Effects to add to the next attack, such as those of Cunning Strike. */
export function StrikeOptions({ label, options, limit, budget, selected, onChange }: StrikeOptionsProps) {
    const spent = options.filter((o) => selected.includes(o.name)).reduce((sum, o) => sum + (o.cost ?? 0), 0);

    const toggle = (name: string) => {
        if (selected.includes(name)) onChange(selected.filter((n) => n !== name));
        else onChange(limit === 1 ? [name] : [...selected, name]);
    };

    return (
        <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5 px-2 py-1 rounded bg-[#181a24] border border-[#c5a059]/40">
            <span className="font-cinzel text-[#e0bc75]">{label}:</span>
            {options.map((option) => {
                const isOn = selected.includes(option.name);
                const others = limit === 1 ? 0 : spent;
                const blocked =
                    !isOn &&
                    ((limit > 1 && selected.length >= limit) ||
                        (budget !== undefined && others + (option.cost ?? 0) > budget));
                return (
                    <button
                        key={option.name}
                        type="button"
                        aria-pressed={isOn}
                        disabled={blocked}
                        onClick={() => toggle(option.name)}
                        className={`px-2 py-0.5 rounded border font-fira-sans text-[11px] transition-colors ${
                            isOn
                                ? "bg-[#c5a059] border-[#c5a059] text-stone-950 font-bold"
                                : "border-[#c5a059]/40 text-[#d1cdb8] hover:border-[#c5a059]"
                        } ${blocked ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                    >
                        {option.name}
                        {option.cost ? ` (−${option.cost}d6)` : ""}
                    </button>
                );
            })}
        </div>
    );
}
