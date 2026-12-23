import type { AoESpellDefinition } from "@/lib/data/spellAoE";
import type { CharacterSpellDetails, SpellMechanics } from "@/lib/types/combat";

/** Multiply or add dice: scaleDice("2d8+3", { extra: 1 }) is "3d8+3". */
function scaleDice(formula: string, { times = 1, extra = 0, flat = 0 }: { times?: number; extra?: number; flat?: number }): string {
    if (/^\d+$/.test(formula)) return `${parseInt(formula) + flat}`;
    return formula.replace(/^(\d+)d/, (_, dice) => `${parseInt(dice) * times + extra}d`);
}

/** The dice that an SRD 5.2 spell rolls, as the backend will roll them. */
export function srdSpellFormula(
    mechanics: SpellMechanics,
    level: number,
    slotLevel: number,
    cantripMultiplier: number,
    spellcastingMod: number
): string {
    const above = level > 0 ? Math.max(0, slotLevel - level) : 0;
    const times = level === 0 ? cantripMultiplier : 1;
    if (mechanics.healing) {
        const healing = scaleDice(mechanics.healing, {
            extra: above * (mechanics.upcast_healing_dice ?? 0),
            flat: above * (mechanics.upcast_healing ?? 0),
        });
        return mechanics.healing_adds_modifier ? `${healing}${spellcastingMod < 0 ? "-" : "+"}${Math.abs(spellcastingMod)}` : healing;
    }
    if (!mechanics.damage) return "";
    const parts = [scaleDice(mechanics.damage, { times, extra: above * (mechanics.upcast_dice ?? 0) })];
    if (mechanics.damage2) {
        parts.push(`${scaleDice(mechanics.damage2, { extra: above * (mechanics.upcast_dice2 ?? 0) })} ${mechanics.damage2_type}`);
    }
    if (mechanics.burst) {
        parts.push(`${scaleDice(mechanics.burst, { extra: above * (mechanics.burst_upcast_dice ?? 0) })} ${mechanics.burst_type}`);
    }
    return parts.join(" + ");
}

/** What the backend says about an SRD 5.2 spell, in the shape that the casting window uses. */
export function srdSpellMechanics(details?: CharacterSpellDetails | null) {
    const mechanics = details?.mechanics;
    if (!details || !mechanics) return null;
    return {
        saveType: mechanics.save_type ?? mechanics.burst_save,
        isAttackRoll: !!mechanics.attack && !mechanics.burst,
        damageType: mechanics.damage_type,
        isHealing: !!mechanics.healing || ["Mass Heal", "Power Word Heal"].includes(details.name),
        condition: mechanics.condition,
        halfOnSave: !!mechanics.half_on_save,
        requiresConcentration: details.concentration,
        range: mechanics.target_range ?? details.range,
        castingTime: details.casting_time,
        isAoE: !!mechanics.area,
        isBonusAction: details.casting_time.startsWith("1 bonus action"),
    };
}

/**
 * The area to aim on the grid, with an SRD 5.2 spell's own numbers over the built-in ones.
 * Pass what the built-in list says about the spell.
 */
export function withSrdArea(
    builtIn: AoESpellDefinition | null,
    details?: CharacterSpellDetails | null
): AoESpellDefinition | null {
    const srd = srdSpellMechanics(details);
    const mechanics = details?.mechanics;
    if (!srd || !mechanics) return builtIn;
    const area = mechanics.area;
    if (!area && (!builtIn || mechanics.attack || mechanics.after_hit)) return null;
    return {
        ...(builtIn ?? { shape: "sphere", size: 20 }),
        ...(area ? { shape: area.shape === "emanation" ? "sphere" : area.shape, size: area.size } : {}),
        range: details?.range,
        saveType: srd.saveType,
        damageFormula: mechanics.damage,
        damageType: srd.damageType,
        halfOnSave: srd.halfOnSave,
        isHealing: srd.isHealing,
        requiresConcentration: srd.requiresConcentration,
        isBonusAction: srd.isBonusAction,
        castingTime: srd.castingTime,
        condition: srd.condition,
    };
}
