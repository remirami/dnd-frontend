"use client";

import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { EncounterBudgets } from "@/lib/types/encounter";

const ROWS = [["low", "Low"], ["moderate", "Moderate"], ["high", "High"]] as const;
const xp = (value: number) => `${value.toLocaleString("en-US")} XP`;

interface BudgetHintProps {
    /** What to hover, tap or focus for the explanation */
    children: React.ReactNode;
    budgets: EncounterBudgets;
    /** What the number next to it says about this fight */
    summary: string;
}

/** Explains the XP budget: on hover with a mouse, and on a tap or key press. */
export default function BudgetHint({ children, budgets, summary }: BudgetHintProps) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger
                type="button"
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setIsOpen(true); }}
                onPointerLeave={(e) => { if (e.pointerType === "mouse") setIsOpen(false); }}
                // A click after hovering shouldn't close it right away
                onClick={(e) => { e.preventDefault(); setIsOpen(true); }}
                className="underline decoration-dotted underline-offset-2 cursor-help hover:text-[#c5a059] focus-visible:text-[#c5a059]"
            >
                {children}
            </PopoverTrigger>
            <PopoverContent
                side="top"
                collisionPadding={12}
                aria-label="What the budget means"
                onOpenAutoFocus={(e) => e.preventDefault()}
                onCloseAutoFocus={(e) => e.preventDefault()}
                className="w-72 p-3 space-y-2 bg-[#10121a] border border-[#c5a059]/40 text-[#d1cdb8] font-lora text-xs leading-relaxed"
            >
                <p>
                    <strong className="text-[#c5a059]">The budget</strong> is how many XP of monsters your party can handle.
                    Every hero adds to it, and higher levels add more. Every monster costs its XP.
                </p>
                <p>{summary}</p>
                <dl className="grid grid-cols-3 gap-2 text-center border-y border-[#c5a059]/15 py-1.5">
                    {ROWS.map(([level, label]) => (
                        <div key={level}>
                            <dt className="text-[11px] text-[#d1cdb8]/60">{label}</dt>
                            <dd className="font-fira-sans font-semibold">{xp(budgets[level])}</dd>
                        </div>
                    ))}
                </dl>
                <p className="text-[#d1cdb8]/60">It only looks at levels, not at classes, gear or tactics, and it isn&apos;t a chance to win.</p>
            </PopoverContent>
        </Popover>
    );
}
