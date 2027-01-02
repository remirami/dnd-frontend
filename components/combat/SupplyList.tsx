import { Button } from "@/components/ui/button";
import type { CombatParticipant } from "@/lib/types/combat";

interface Supply {
    id: number;
    quantity: number;
    at_hand?: number;
    item_details: { name: string; supply: { how: "throw" | "coat"; text: string } };
}

/** Flasks and nets to throw at the chosen enemy, and poison for a weapon */
export default function SupplyList({ supplies, user, target, canAttack, disabled, onUse }: {
    supplies: Supply[];
    user: CombatParticipant;
    /** The chosen enemy */
    target?: CombatParticipant;
    /** The user has an attack left */
    canAttack: boolean;
    disabled: boolean;
    onUse: (name: string, targetId: number) => void;
}) {
    return (
        <section aria-label="Things to throw and poison" className="space-y-2 not-first:border-t not-first:border-[#c5a059]/20 not-first:pt-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {supplies.map(({ id, quantity, at_hand = quantity, item_details: { name, supply } }) => {
                    const isThrown = supply.how === "throw";
                    return (
                        <div key={id} className="p-3 rounded-lg border border-orange-500/50 bg-orange-950/30 flex items-center justify-between gap-2 shadow-sm">
                            <div className="flex flex-col min-w-0">
                                <span className="font-cinzel text-xs font-bold text-orange-200">
                                    {name} <span className="text-[10px] text-orange-300 font-fira-sans">x{at_hand}</span>
                                </span>
                                <span className="text-[11px] text-orange-200/80 mt-0.5">{supply.text}</span>
                            </div>
                            <Button
                                size="sm"
                                aria-label={`${isThrown ? "Throw" : "Apply"} ${name}`}
                                disabled={disabled || at_hand < 1 || (isThrown ? !target || !canAttack : user.bonus_action_used)}
                                onClick={() => onUse(name, isThrown && target ? target.id : user.id)}
                                className="h-7 px-3 shrink-0 bg-orange-800 hover:bg-orange-700 text-white font-cinzel font-bold text-xs shadow-sm cursor-pointer"
                            >
                                {isThrown ? "Throw" : "Apply"}
                            </Button>
                        </div>
                    );
                })}
            </div>
            <p className="text-[#d1cdb8]/70">
                {target
                    ? `Throwing something at ${target.name} takes the place of an attack. Poison takes a Bonus Action.`
                    : "Choose an enemy to throw something at. That takes the place of an attack. Poison takes a Bonus Action."}
            </p>
        </section>
    );
}
