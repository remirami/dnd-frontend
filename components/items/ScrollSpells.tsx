import { useEffect, useState } from "react";
import { toast } from "sonner";
import { charactersApi } from "@/lib/api/characters";
import type { CharacterItem } from "@/lib/types/character";

/** The spells on a stack of Spell Scrolls, and the choice for those that have none yet */
export default function ScrollSpells({ characterId, scroll, onChange }: {
    characterId: number;
    scroll: CharacterItem;
    onChange: (spells: string[]) => void;
}) {
    const [options, setOptions] = useState<string[] | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const chosen = scroll.scroll_spells ?? [];
    const open = scroll.quantity - chosen.length;

    useEffect(() => {
        let isCurrent = true;
        charactersApi.scrollSpells(characterId, scroll.id)
            .then(({ data }) => isCurrent && setOptions(data.spells))
            .catch(() => toast.error("Couldn't load the spells for this scroll"));
        return () => { isCurrent = false; };
    }, [characterId, scroll.id]);

    const choose = async (spell: string) => {
        setIsSaving(true);
        try {
            const { data } = await charactersApi.chooseScrollSpell(characterId, scroll.id, spell);
            toast.success(data.message);
            onChange(data.scroll_spells);
        } catch (error) {
            const answer = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
            toast.error(answer || "Couldn't put the spell on the scroll");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-2 rounded-sm border border-[#c5a059]/30 bg-[#181a21] space-y-2">
            {chosen.length > 0 && <p><span className="text-[#c5a059]">On {chosen.length === 1 ? "the scroll" : "the scrolls"}:</span> {chosen.join(", ")}</p>}
            {open > 0 && options && (options.length ? (
                <label className="flex flex-wrap items-center gap-2">
                    <span className="text-[#c5a059]">{chosen.length ? "Spell for another scroll" : "Spell on the scroll"}</span>
                    <select
                        value=""
                        disabled={isSaving}
                        onChange={(e) => choose(e.target.value)}
                        className="bg-[#0c0d12] border border-[#c5a059]/40 rounded-sm px-2 py-1"
                    >
                        <option value="" disabled>Choose a spell</option>
                        {options.map((spell) => <option key={spell} value={spell}>{spell}</option>)}
                    </select>
                </label>
            ) : (
                <p>No spell of this level is on this character&apos;s class list, so they can&apos;t read this scroll.</p>
            ))}
            {open > 0 && !!options?.length && <p className="text-xs text-[#d1cdb8]/70">You can&apos;t change the spell afterwards.</p>}
        </div>
    );
}
