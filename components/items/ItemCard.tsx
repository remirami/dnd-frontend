import type { ItemDetails, WorksInFights } from "@/lib/types/item";

export const RARITIES: Record<string, { label: string; color: string }> = {
    ordinary: { label: "Not magical", color: "text-[#d1cdb8]/70 border-[#d1cdb8]/25" },
    common: { label: "Common", color: "text-[#d1cdb8] border-[#c5a059]/40" },
    uncommon: { label: "Uncommon", color: "text-green-400 border-green-600/50" },
    rare: { label: "Rare", color: "text-blue-400 border-blue-600/50" },
    very_rare: { label: "Very Rare", color: "text-purple-400 border-purple-600/50" },
    legendary: { label: "Legendary", color: "text-[#e0bc75] border-[#c5a059]" },
    artifact: { label: "Artifact", color: "text-red-400 border-red-600/50" },
};

/** Says so when an item doesn't do all that its description says yet */
export function FightNote({ works, isMagical = true, drink }: { works?: WorksInFights; isMagical?: boolean; drink?: string | null }) {
    if (drink) return <p><strong className="text-[#c5a059]">In a fight</strong> {drink}{works === "part" && ". The rest of its description has no effect yet."}</p>;
    if (works !== "none" && works !== "part") return null;
    return (
        <p className="px-2 py-1.5 rounded border border-amber-500/40 bg-amber-950/30 text-amber-200/90">
            {works === "part"
                ? "Only its basic numbers and bonuses work in fights so far. Its other powers don't have an effect yet."
                : isMagical ? "Its powers don't have an effect in fights yet." : "It can't be used in fights yet."}
        </p>
    );
}

/** The description, with the tables that some items have */
function ItemText({ text }: { text: string }) {
    // Lines of a table have columns with "|" between them. Other paragraphs are separated by an empty line.
    const parts: { isTable: boolean; lines: string[] }[] = [];
    let isNewPart = true;
    for (const line of text.split("\n")) {
        const isTable = line.includes("|");
        if (!line.trim()) isNewPart = true;
        else if (isNewPart || parts[parts.length - 1].isTable !== isTable) {
            parts.push({ isTable, lines: [line] });
            isNewPart = false;
        } else parts[parts.length - 1].lines.push(line);
    }
    return parts.map(({ isTable, lines }, i) => {
        if (!isTable) {
            const part = lines.join("\n");
            // A heading such as "Curse." comes first in its paragraph
            const heading = part.match(/^([A-Z][^.\n]{2,45}\.) (?=\S)/);
            const isHeading = i > 0 && heading && heading[1].split(" ").every((word) => /^[A-Z(\d&+]|^(of|the|and|a|an|to|from|with|for|in|or|by|on|per)\b/.test(word));
            return (
                <p key={i} className="whitespace-pre-line">
                    {isHeading ? <><strong className="text-[#c5a059]">{heading[1]}</strong> {part.slice(heading[0].length)}</> : part}
                </p>
            );
        }
        const rows = lines
            .filter((line) => !/^[\s|:-]+$/.test(line))
            .map((line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));
        return (
            <div key={i} className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr>{rows[0]?.map((cell, c) => <th key={c} className="py-1 pr-3 border-b border-[#c5a059]/30 text-[#c5a059]">{cell}</th>)}</tr>
                    </thead>
                    <tbody>
                        {rows.slice(1).map((row, r) => (
                            <tr key={r}>{row.map((cell, c) => <td key={c} className="py-1 pr-3 align-top border-b border-[#c5a059]/10">{cell}</td>)}</tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    });
}

/** What an item is and does */
export default function ItemCard({ item }: { item: ItemDetails }) {
    const { magic } = item;
    const rarity = RARITIES[item.is_magical ? item.rarity : "ordinary"] ?? RARITIES.common;
    const bonuses = magic ? [
        magic.bonus_to_hit === magic.bonus_to_damage
            ? magic.bonus_to_hit > 0 && `+${magic.bonus_to_hit} to attacks and damage`
            : [magic.bonus_to_hit > 0 && `+${magic.bonus_to_hit} to attacks`, magic.bonus_to_damage > 0 && `+${magic.bonus_to_damage} to damage`].filter(Boolean).join(", "),
        magic.bonus_to_ac > 0 && `+${magic.bonus_to_ac} to Armor Class`,
        magic.bonus_to_saves > 0 && `+${magic.bonus_to_saves} to saving throws`,
    ].filter(Boolean) : [];
    const isShield = item.armor_type === "shield";
    const armorClass = item.base_ac != null && (isShield
        ? `+${item.base_ac}`
        : `${item.base_ac}${item.max_dex_bonus === 0 ? "" : item.max_dex_bonus ? ` + Dex (up to ${item.max_dex_bonus})` : " + Dex"}`);
    const properties = (item.properties ?? []).map(({ name }) => name === "Versatile" && item.versatile_damage ? `Versatile (${item.versatile_damage})` : name);

    const facts = [
        ["Damage", item.damage_dice && `${item.damage_dice} ${(item.damage_type ?? "").toLowerCase()}`],
        ["Properties", properties.join(", ")],
        ["Range", item.range_normal ? `${item.range_normal} ft, or ${item.range_long} ft with disadvantage` : ""],
        ["Mastery", item.mastery_property && item.mastery_property[0].toUpperCase() + item.mastery_property.slice(1)],
        ["Armor Class", armorClass],
        ["Needs", item.min_strength ? `Strength ${item.min_strength}` : ""],
        ["Stealth", item.stealth_disadvantage ? "Disadvantage" : ""],
        ["Bonus", bonuses.join(", ")],
        ["Charges", magic?.charges ? `${magic.charges}${magic.recharge ? ` (regains ${magic.recharge} at dawn)` : ""}` : ""],
    ].filter(([, value]) => value);

    return (
        <>
            <p className="italic text-[#d1cdb8]/60">
                <span className={rarity.color.split(" ")[0]}>{rarity.label}</span>
                {" · "}{item.weapon_type_display ?? item.armor_type_display ?? item.item_type ?? item.category?.name}
                {item.requires_attunement && ` · needs attunement${item.attunement_by ? ` by ${item.attunement_by}` : ""}`}
            </p>
            <p className="font-fira-sans">
                {item.price && <><strong className="text-[#c5a059]">Price</strong> {item.price}{" · "}</>}
                <strong className="text-[#c5a059]">Weight</strong> {Number(item.weight)} lb
            </p>
            {facts.length > 0 && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-y border-[#c5a059]/15 py-1.5">
                    {facts.map(([label, value]) => (
                        <div key={label as string} className="contents">
                            <dt className="text-[#d1cdb8]/60">{label}</dt>
                            <dd className="font-fira-sans">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <FightNote works={item.in_fights} isMagical={item.is_magical} drink={item.drink ?? item.power ?? item.supply?.text} />
            {item.description && <ItemText text={item.description} />}
        </>
    );
}
