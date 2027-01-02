"use client";

import type { CharacterSpell, CombatParticipant, ItemSpell } from "@/lib/types/combat";

/** The levels at which a charge or more is left for the spell */
export function affordableLevels({ costs, charges, used }: ItemSpell) {
    if (used) return [];
    return Object.keys(costs).map(Number).filter((level) => costs[level] <= charges);
}

export function costText({ costs, once_a_day, scrolls }: ItemSpell, level: number) {
    if (scrolls) return scrolls === 1 ? "1 scroll" : `${scrolls} scrolls`;
    if (once_a_day) return "once a day";
    return costs[level] === 0 ? "no charge" : `${costs[level]} charge${costs[level] === 1 ? "" : "s"}`;
}

/** The spell in the form that the casting window works with */
function asSpell(from: ItemSpell): CharacterSpell {
    const details = from.spell_details;
    return {
        id: -from.item_id,
        character: 0,
        name: from.name,
        level: details?.level ?? from.level,
        level_display: details?.level_display ?? "",
        school: details?.school ?? "",
        is_prepared: true,
        is_ritual: false,
        description: details?.description,
        range: from.reach ? `${from.reach} feet` : from.area_size && details ? details.range.replace(/\d+/, String(from.area_size)) : details?.range,
        spell_details: details,
        from_item: from,
    };
}

/** The spells of the wands, staffs and other magic items in hand */
export default function ItemSpells({ caster, disabled, canAct, onChoose }: {
    caster: CombatParticipant;
    /** The caster can't act at all */
    disabled: boolean;
    /** The caster has their action left */
    canAct: boolean;
    onChoose: (spell: CharacterSpell) => void;
}) {
    const items = new Map<number, ItemSpell[]>();
    for (const spell of caster.item_spells ?? []) items.set(spell.item_id, [...(items.get(spell.item_id) ?? []), spell]);

    return [...items.entries()].map(([id, spells]) => (
        <section key={id} aria-label={spells[0].item} className="border-b border-[#c5a059]/15 pb-3 last:border-b-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
                <h4 className="text-xs font-cinzel font-bold text-orange-200 uppercase tracking-wider">{spells[0].item}</h4>
                {spells[0].max_charges > 0 && (
                    <span className="text-[10px] font-fira-sans font-bold px-2 py-0.5 rounded bg-orange-950/80 border border-orange-500/50 text-orange-200">
                        {spells[0].charges} / {spells[0].max_charges} charges
                    </span>
                )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {spells.map((spell) => {
                    const again = caster.repeatable_spell?.spell === spell.name.toLowerCase() ? caster.repeatable_spell : undefined;
                    const costs = Object.keys(spell.costs).map(Number);
                    const isBonus = again?.ready ? again.cost === "bonus" : !!spell.spell_details?.casting_time.toLowerCase().includes("bonus");
                    const mayAct = again?.ready && again.cost === "free" ? true : isBonus ? !caster.bonus_action_used : canAct;
                    return (
                        <button
                            key={spell.name}
                            type="button"
                            disabled={disabled || !mayAct || (!again && !affordableLevels(spell).length)}
                            onClick={() => onChoose(asSpell(spell))}
                            className="flex items-center justify-between gap-2 rounded-lg border p-2 text-left bg-[#1d1812] border-orange-800/60 hover:border-orange-400 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        >
                            <span className="font-lora font-semibold text-xs text-orange-100">{spell.scrolls != null ? "📜" : "🪄"} {spell.name}</span>
                            <span className="text-[10px] font-fira-sans text-orange-200/80 text-right">
                                {again ? "use again" : spell.used ? "used today" : `${costText(spell, costs[0])}${costs.length > 1 ? " or more" : ""}`}
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    ));
}
