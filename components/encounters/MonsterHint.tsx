"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BestiaryStatblockModal } from "@/components/bestiary/BestiaryStatblockModal";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { enemiesApi } from "@/lib/api/enemies";
import type { Enemy, EnemyAction } from "@/lib/types/enemy";
import { resolveSizeDisplay } from "@/lib/utils";

// Monsters don't change while someone is planning, so each is loaded once
const loaded = new Map<number, Promise<Enemy>>();

function loadMonster(id: number): Promise<Enemy> {
    let monster = loaded.get(id);
    if (!monster) {
        monster = enemiesApi.getById(id).then((response) => response.data);
        monster.catch(() => loaded.delete(id));
        loaded.set(id, monster);
    }
    return monster;
}

const ABILITIES = [["STR", "strength"], ["DEX", "dexterity"], ["CON", "constitution"], ["INT", "intelligence"], ["WIS", "wisdom"], ["CHA", "charisma"]] as const;
const signed = (value: number) => (value >= 0 ? `+${value}` : `${value}`);

/** An action in a few words, such as "+6 to hit · 2d8+4 bludgeoning", or the spells it can cast */
function summarize(action: EnemyAction): string {
    const text = action.description;
    const spells = text.split("\n").filter((line) => /^(At Will|\d+\/Day( Each)?):/.test(line));
    if (spells.length > 0) return spells.join(" · ");

    const numbers = [
        action.attack_bonus != null && `${signed(action.attack_bonus)} to hit`,
        action.saving_throw_dc && `DC ${action.saving_throw_dc} ${action.saving_throw_ability ?? ""} save`.replace("  ", " "),
        action.damage_rolls.map((roll) => roll.formula).join(" + "),
        action.conditions_inflicted_names?.join(", "),
    ].filter(Boolean).join(" · ");
    return numbers || (text.length > 110 ? `${text.slice(0, 110).trimEnd()}…` : text);
}

function MonsterCard({ monster }: { monster: Enemy }) {
    const { stats } = monster;
    const damage = (type: string) => (monster.resistances ?? [])
        .filter((r) => r.resistance_type?.toLowerCase() === type)
        .map((r) => r.damage_type?.name.toLowerCase());
    const defenses = [
        { label: "Vulnerable to", names: damage("vulnerability"), color: "text-amber-400" },
        { label: "Resists", names: damage("resistance"), color: "text-cyan-400" },
        { label: "Immune to", names: [...damage("immunity"), ...(monster.condition_immunities ?? []).map((c) => c.condition?.name.toLowerCase())], color: "text-rose-400" },
    ].filter(({ names }) => names.length > 0);
    const actions = (monster.actions ?? []).filter((a) => a.action_type !== "legendary_action" && a.name.toLowerCase() !== "multiattack");
    const legendary = (monster.actions ?? []).filter((a) => a.action_type === "legendary_action").map((a) => a.name);
    const extras = [
        { label: "Traits", names: (monster.traits ?? []).map((t) => t.name) },
        { label: "Legendary actions", names: legendary.length > 0 ? legendary : (monster.legendary_actions ?? []).map((a) => a.name) },
    ].filter(({ names }) => names.length > 0);

    return (
        <>
            <p className="italic text-[#d1cdb8]/60">
                {resolveSizeDisplay(monster.size, monster.size_display)} {(monster.creature_type_display || monster.creature_type || "creature").toLowerCase()}, CR {monster.challenge_rating}
            </p>
            <p className="font-fira-sans">
                <strong className="text-[#c5a059]">AC</strong> {monster.ac ?? stats?.armor_class ?? "?"}
                {" · "}<strong className="text-[#c5a059]">HP</strong> {monster.hp ?? stats?.hit_points ?? "?"}
                {stats?.speed && <>{" · "}<strong className="text-[#c5a059]">Speed</strong> {stats.speed}</>}
            </p>
            {stats && (
                <dl className="grid grid-cols-6 text-center border-y border-[#c5a059]/15 py-1.5">
                    {ABILITIES.map(([label, ability]) => (
                        <div key={label}>
                            <dt className="text-[10px] text-[#d1cdb8]/60">{label}</dt>
                            <dd className="font-fira-sans font-semibold">{signed(Math.floor(((stats[ability] ?? 10) - 10) / 2))}</dd>
                        </div>
                    ))}
                </dl>
            )}
            {defenses.map(({ label, names, color }) => (
                <p key={label}><strong className={color}>{label}</strong> {names.filter(Boolean).join(", ")}</p>
            ))}
            {(monster.multiattack || actions.length > 0) && (
                <ul className="space-y-1">
                    {monster.multiattack && <li><strong>Multiattack.</strong> <span className="text-[#d1cdb8]/75">{monster.multiattack.description}</span></li>}
                    {actions.map((action) => (
                        <li key={action.id}>
                            <strong>{action.name}.</strong>{" "}
                            <span className="text-[#d1cdb8]/75">
                                {summarize(action)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            {extras.map(({ label, names }) => (
                <p key={label}><strong>{label}:</strong> <span className="text-[#d1cdb8]/75">{names.join(", ")}</span></p>
            ))}
        </>
    );
}

interface MonsterHintProps {
    id: number;
    name: string;
    /** In a row that does something itself on a click: a mouse click goes to the row, as hovering already shows the card */
    inClickableRow?: boolean;
}

/** A monster's name that shows its main numbers: on hover with a mouse, and on a tap or key press. */
export default function MonsterHint({ id, name, inClickableRow = false }: MonsterHintProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isFullOpen, setIsFullOpen] = useState(false);
    const [monster, setMonster] = useState<Enemy | null>(null);
    const [failed, setFailed] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const byKeyboard = useRef(false);

    useEffect(() => () => clearTimeout(timer.current), []);

    const show = () => {
        clearTimeout(timer.current);
        setIsOpen(true);
        setFailed(false);
        loadMonster(id).then(setMonster, () => setFailed(true));
    };
    const hide = () => {
        clearTimeout(timer.current);
        setIsOpen(false);
    };
    // Wait a moment, so passing over a list opens nothing, and the mouse can move into the card
    const later = (e: React.PointerEvent, action: () => void) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(action, 200);
    };

    return (
        <>
            <Popover open={isOpen} onOpenChange={(open) => { if (!open) hide(); }}>
                <PopoverTrigger
                    type="button"
                    onPointerEnter={(e) => later(e, () => { byKeyboard.current = false; show(); })}
                    onPointerLeave={(e) => later(e, hide)}
                    onClick={(e) => {
                        e.preventDefault();
                        if (inClickableRow && (e.nativeEvent as PointerEvent).pointerType === "mouse") return hide();
                        e.stopPropagation();
                        byKeyboard.current = e.detail === 0;
                        show();
                    }}
                    className="text-left underline decoration-dotted decoration-[#d1cdb8]/40 underline-offset-2 cursor-help hover:text-[#c5a059] focus-visible:text-[#c5a059]"
                >
                    {name}
                </PopoverTrigger>
                <PopoverContent
                    side="top"
                    collisionPadding={12}
                    aria-label={`About ${name}`}
                    onPointerEnter={() => clearTimeout(timer.current)}
                    // React also passes clicks in here on to the row that the name is in
                    onClick={(e) => e.stopPropagation()}
                    onPointerLeave={(e) => later(e, hide)}
                    // Only the keyboard needs the focus moved into the card
                    onOpenAutoFocus={(e) => { if (!byKeyboard.current) e.preventDefault(); }}
                    onCloseAutoFocus={(e) => { if (!byKeyboard.current) e.preventDefault(); }}
                    className="w-80 max-w-[calc(100vw-24px)] max-h-[min(28rem,var(--radix-popover-content-available-height))] flex flex-col gap-2 p-3 bg-[#10121a] border border-[#c5a059]/40 text-[#d1cdb8] font-lora text-xs leading-relaxed"
                >
                    <h3 className="font-cinzel text-sm font-bold text-[#c5a059]">{name}</h3>
                    {monster ? (
                        <>
                            <div className="min-h-0 overflow-y-auto space-y-2"><MonsterCard monster={monster} /></div>
                            <button
                                type="button"
                                onClick={() => { hide(); setIsFullOpen(true); }}
                                className="shrink-0 w-full py-1.5 rounded border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#c5a059] hover:bg-[#c5a059]/25 font-semibold cursor-pointer transition-colors"
                            >
                                Full stat block
                            </button>
                        </>
                    ) : (
                        <p role={failed ? "alert" : "status"} className="italic text-[#d1cdb8]/60">
                            {failed ? "Couldn't load this monster. Try again in a moment." : "Loading..."}
                        </p>
                    )}
                </PopoverContent>
            </Popover>
            {isFullOpen && createPortal(
                <div onClick={(e) => e.stopPropagation()}>
                    <BestiaryStatblockModal enemy={monster} onClose={() => setIsFullOpen(false)} />
                </div>,
                document.body,
            )}
        </>
    );
}
