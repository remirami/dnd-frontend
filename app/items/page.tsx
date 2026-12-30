"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import FancyHeaderLogo from "@/components/ui/FancyHeaderLogo";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ItemCard, { RARITIES } from "@/components/items/ItemCard";
import { charactersApi } from "@/lib/api/characters";
import { itemsApi, loadItem } from "@/lib/api/items";
import { useAuthStore } from "@/lib/stores/authStore";
import type { Character } from "@/lib/types/character";
import type { CatalogEntry, ItemDetails } from "@/lib/types/item";

const KINDS: [string, string][] = [
    ["weapon", "Weapons"], ["armor", "Armor & Shields"], ["ammunition", "Ammunition"], ["potion", "Potions"],
    ["scroll", "Scrolls"], ["ring", "Rings"], ["wand", "Wands"], ["staff", "Staffs"], ["rod", "Rods"],
    ["wondrous", "Wondrous Items"], ["gear", "Adventuring Gear"], ["tool", "Tools"],
];
const KIND_NAMES: Record<string, string> = {
    weapon: "Weapon", armor: "Armor", ammunition: "Ammunition", potion: "Potion", scroll: "Scroll", ring: "Ring",
    wand: "Wand", staff: "Staff", rod: "Rod", wondrous: "Wondrous item", gear: "Gear", tool: "Tool",
};
const PAGE_SIZE = 48;
const FIELD = "w-full px-3 py-2.5 bg-[#0c0d12]/90 border border-[#c5a059]/30 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-[#c5a059] font-lora";

/** The entries that match, those with the words in their own name first */
function findEntries(entries: CatalogEntry[], search: string, kind: string, rarity: string, onlyWorking: boolean) {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const has = (name: string) => words.every((word) => name.toLowerCase().includes(word));
    const found = entries.filter((entry) =>
        (!kind || entry.kind === kind) &&
        (!rarity || entry.rarity === rarity) &&
        (!onlyWorking || entry.in_fights === null || entry.in_fights === "all") &&
        (has(entry.name) || entry.versions.some(({ name }) => has(name))));
    return words.length > 0 ? [...found.filter((e) => has(e.name)), ...found.filter((e) => !has(e.name))] : found;
}

function ItemWindow({ entry, search, characters, characterId, onCharacter, onClose }: {
    entry: CatalogEntry;
    search: string;
    characters: Character[];
    characterId: number | null;
    onCharacter: (id: number) => void;
    onClose: () => void;
}) {
    // Open the version that was searched for, such as "flame tongue rapier"
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const [versionId, setVersionId] = useState(
        (entry.versions.find(({ name }) => words.every((word) => name.toLowerCase().includes(word))) ?? entry.versions[0]).id);
    const [item, setItem] = useState<ItemDetails | null>(null);
    const [failed, setFailed] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const version = entry.versions.find(({ id }) => id === versionId)!;
    const character = characters.find(({ id }) => id === characterId);

    useEffect(() => {
        let isCurrent = true;
        loadItem(versionId).then(
            (loaded) => { if (isCurrent) { setItem(loaded); setFailed(false); } },
            () => { if (isCurrent) setFailed(true); },
        );
        return () => { isCurrent = false; };
    }, [versionId]);

    const add = async () => {
        if (!character) return;
        setIsAdding(true);
        try {
            await charactersApi.addItem(character.id, { item_id: versionId, quantity: 1 });
            toast.success(`Added ${version.name} to ${character.name}'s inventory`);
        } catch {
            toast.error(`Couldn't add ${version.name}. Try again in a moment.`);
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent className="bg-[#12141a] border border-[#c5a059] max-w-xl max-h-[88vh] flex flex-col rounded-sm shadow-2xl text-[#d1cdb8] font-lora text-sm">
                <DialogHeader>
                    <DialogTitle className="font-cinzel text-xl font-bold text-[#c5a059] pr-6">{version.name}</DialogTitle>
                    <DialogDescription className="sr-only">What this item is and does</DialogDescription>
                </DialogHeader>
                {entry.versions.length > 1 && (
                    <label className="block text-xs text-[#d1cdb8]/70">
                        Version ({entry.versions.length})
                        <select value={versionId} onChange={(e) => setVersionId(Number(e.target.value))} className={`${FIELD} mt-1 cursor-pointer`}>
                            {entry.versions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                        </select>
                    </label>
                )}
                <div className="min-h-0 overflow-y-auto space-y-3 leading-relaxed pr-1">
                    {item?.id === versionId ? <ItemCard item={item} /> : (
                        <p role={failed ? "alert" : "status"} className="italic text-[#d1cdb8]/60">
                            {failed ? "Couldn't load this item. Try again in a moment." : "Loading..."}
                        </p>
                    )}
                </div>
                {characters.length > 0 && (
                    <div className="flex flex-wrap items-end gap-2 pt-3 border-t border-[#c5a059]/20">
                        <label className="flex-1 min-w-40 text-xs text-[#d1cdb8]/70">
                            Give it to
                            <select value={characterId ?? ""} onChange={(e) => onCharacter(Number(e.target.value))} className={`${FIELD} mt-1 cursor-pointer`}>
                                <option value="" disabled>Choose a character</option>
                                {characters.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                            </select>
                        </label>
                        <button
                            type="button"
                            onClick={add}
                            disabled={!character || isAdding}
                            className="px-4 py-2.5 rounded-lg bg-[#c5a059] hover:bg-[#d6b16a] text-[#0c0d12] font-cinzel text-sm font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            {isAdding ? "Adding..." : "Add to inventory"}
                        </button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

function ItemBrowser() {
    const fromCharacter = Number(useSearchParams().get("character")) || null;
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const [entries, setEntries] = useState<CatalogEntry[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [characters, setCharacters] = useState<Character[]>([]);
    const [characterId, setCharacterId] = useState<number | null>(fromCharacter);
    const [search, setSearch] = useState("");
    const [kind, setKind] = useState("");
    const [rarity, setRarity] = useState("");
    const [onlyWorking, setOnlyWorking] = useState(false);
    const [shown, setShown] = useState(PAGE_SIZE);
    const [selected, setSelected] = useState<CatalogEntry | null>(null);

    useEffect(() => {
        itemsApi.getCatalog().then((response) => setEntries(response.data), () => setFailed(true));
    }, []);
    useEffect(() => {
        if (!isAuthenticated) return;
        charactersApi.getAll().then((response) => {
            const own = response.data.results || [];
            setCharacters(own);
            if (own.length === 1) setCharacterId(own[0].id);
        }, () => { /* Browsing works without them */ });
    }, [isAuthenticated]);

    const found = findEntries(entries ?? [], search, kind, rarity, onlyWorking);
    const visitor = characters.find(({ id }) => id === fromCharacter);
    const change = (action: () => void) => { action(); setShown(PAGE_SIZE); };
    const reset = () => change(() => { setSearch(""); setKind(""); setRarity(""); setOnlyWorking(false); });

    return (
        <>
            {visitor && (
                <Link href={`/characters/${visitor.id}`} className="inline-block mb-4 font-lora text-sm text-[#c5a059] hover:underline">
                    ← Back to {visitor.name}
                </Link>
            )}
            <div className="mb-6 p-4 sm:p-5 bg-[#14161d] border border-[#c5a059]/40 rounded-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] gap-3 items-end">
                    <label className="text-xs text-[#d1cdb8]/70 font-lora sm:col-span-2 lg:col-span-1">
                        Search
                        <span className="relative block mt-1">
                            <Search className="w-4 h-4 text-[#c5a059] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input type="search" value={search} onChange={(e) => change(() => setSearch(e.target.value))} placeholder="Such as flame tongue or potion" className={`${FIELD} pl-10`} />
                        </span>
                    </label>
                    <label className="text-xs text-[#d1cdb8]/70 font-lora">
                        Type
                        <select value={kind} onChange={(e) => change(() => setKind(e.target.value))} className={`${FIELD} mt-1 cursor-pointer`}>
                            <option value="">All types</option>
                            {KINDS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </label>
                    <label className="text-xs text-[#d1cdb8]/70 font-lora">
                        Rarity
                        <select value={rarity} onChange={(e) => change(() => setRarity(e.target.value))} className={`${FIELD} mt-1 cursor-pointer`}>
                            <option value="">All rarities</option>
                            {Object.entries(RARITIES).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </label>
                    <button type="button" onClick={reset} className="py-2.5 px-4 rounded-lg border border-[#c5a059]/30 hover:border-[#c5a059] text-sm font-semibold text-[#c5a059] flex items-center justify-center gap-1.5 cursor-pointer font-cinzel sm:col-span-2 lg:col-span-1">
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-[#c5a059]/15 text-xs text-[#d1cdb8]/70 font-lora">
                    <span role="status">{entries ? `${found.length} ${found.length === 1 ? "item" : "items"}` : ""}</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={onlyWorking} onChange={(e) => change(() => setOnlyWorking(e.target.checked))} className="accent-[#c5a059]" />
                        Hide magic that doesn&apos;t fully work in fights yet
                    </label>
                </div>
            </div>

            {!entries ? (
                <p role={failed ? "alert" : "status"} className="py-16 text-center font-lora text-[#d1cdb8]/70">
                    {failed ? "Couldn't load the items. Refresh the page to try again." : "Loading items..."}
                </p>
            ) : found.length === 0 ? (
                <p className="py-16 text-center font-lora text-[#d1cdb8]/70">No items match. Try another word, or press Reset.</p>
            ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {found.slice(0, shown).map((entry) => {
                        const { label, color } = RARITIES[entry.rarity] ?? RARITIES.common;
                        const facts = [
                            KIND_NAMES[entry.kind],
                            entry.summary,
                            entry.versions.length > 1 ? `${entry.versions.length} versions` : entry.versions[0].price,
                            entry.requires_attunement && "Attunement",
                        ].filter(Boolean);
                        return (
                            <li key={`${entry.name}-${entry.rarity}`}>
                                <button
                                    type="button"
                                    onClick={() => setSelected(entry)}
                                    className="w-full h-full p-3 text-left bg-[#12141a] border border-[#c5a059]/25 hover:border-[#c5a059]/70 rounded-lg cursor-pointer transition-colors"
                                >
                                    <span className="flex items-start justify-between gap-2">
                                        <span className="font-cinzel font-bold text-white">{entry.name}</span>
                                        {entry.rarity !== "ordinary" && (
                                            <span className={`shrink-0 px-1.5 py-0.5 rounded border text-[11px] font-fira-sans ${color}`}>{label}</span>
                                        )}
                                    </span>
                                    <span className="block mt-1 text-xs font-lora text-[#d1cdb8]/70">{facts.join(" · ")}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
            {found.length > shown && (
                <div className="mt-6 text-center">
                    <button type="button" onClick={() => setShown(shown + PAGE_SIZE)} className="px-5 py-2.5 rounded-lg border border-[#c5a059]/50 text-[#c5a059] hover:bg-[#c5a059]/10 font-cinzel text-sm font-semibold cursor-pointer">
                        Show more
                    </button>
                </div>
            )}
            {selected && (
                <ItemWindow
                    entry={selected}
                    search={search}
                    characters={characters}
                    characterId={characters.some(({ id }) => id === characterId) ? characterId : null}
                    onCharacter={setCharacterId}
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    );
}

export default function ItemsPage() {
    return (
        <div className="min-h-screen bg-[#0c0d12] text-slate-100">
            <Navbar />
            <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-10">
                <div className="text-center mb-8">
                    <FancyHeaderLogo title="ITEMS" subtitle="SRD 5.2 GEAR, WEAPONS & MAGIC ITEMS" />
                </div>
                <Suspense fallback={<p role="status" className="py-16 text-center font-lora text-[#d1cdb8]/70">Loading items...</p>}>
                    <ItemBrowser />
                </Suspense>
            </main>
        </div>
    );
}
