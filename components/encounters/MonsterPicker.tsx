"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Search, Shuffle, Skull, X } from "lucide-react";
import MonsterHint from "@/components/encounters/MonsterHint";
import FantasyCard from "@/components/ui/FantasyCard";
import { enemiesApi } from "@/lib/api/enemies";
import type { Enemy } from "@/lib/types/enemy";

interface MonsterPickerProps {
    /** How many monsters are in the fight */
    count: number;
    max: number;
    /** The heroes and monsters together are at the limit */
    isTotalFull: boolean;
    maxTotal: number;
    onAdd: (enemy: Enemy) => void | Promise<void>;
    onError: (message: string) => void;
}

/** Finds monsters by name, challenge rating or type, and adds them to a fight. */
export default function MonsterPicker({ count, max, isTotalFull, maxTotal, onAdd, onError }: MonsterPickerProps) {
    const [enemies, setEnemies] = useState<Enemy[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCr, setFilterCr] = useState("");
    const [filterType, setFilterType] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [isAddingRandom, setIsAddingRandom] = useState(false);
    const isFull = count >= max;

    // Search + filter effect — fires whenever search text, CR, or type changes
    useEffect(() => {
        const fetchEnemies = async () => {
            const hasQuery = searchQuery.trim().length > 0;
            const hasFilter = filterCr !== "" || filterType !== "";

            if (!hasQuery && !hasFilter) {
                setEnemies([]);
                return;
            }

            setIsSearching(true);
            try {
                const response = await enemiesApi.filter({
                    search: searchQuery.trim() || undefined,
                    cr: filterCr || undefined,
                    type: filterType || undefined,
                });
                const results = Array.isArray(response.data) ? response.data : (response.data as any).results || [];
                setEnemies(results);
            } catch (error) {
                console.error("Search failed:", error);
            } finally {
                setIsSearching(false);
            }
        };

        const timeoutId = setTimeout(fetchEnemies, 350);
        return () => clearTimeout(timeoutId);
    }, [searchQuery, filterCr, filterType]);

    const handleRandom = async () => {
        if (isFull || isTotalFull) return;
        setIsAddingRandom(true);
        try {
            const response = await enemiesApi.random({
                cr: filterCr || undefined,
                type: filterType || undefined,
            });
            const enemy = response.data;
            if (!enemy?.id) throw new Error("No enemy returned");
            await onAdd(enemy);
        } catch (error: any) {
            const msg = error?.response?.data?.error || "No enemies found with those filters.";
            onError(msg);
        } finally {
            setIsAddingRandom(false);
        }
    };

    return (
        <FantasyCard className="p-0 overflow-hidden">
            {/* Section header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#c5a059]/20 bg-[radial-gradient(ellipse_at_top_left,#1a1d29_0%,#181a21_100%)]">
                <div className="flex items-center gap-2.5">
                    <Skull className="w-4 h-4 text-[#c5a059]" />
                    <div>
                        <h2 className="font-cinzel-decorative text-sm font-bold text-[#c5a059] tracking-wide">
                            Bestiary — Add Enemies
                        </h2>
                        <p className="font-lora text-[10px] text-[#d1cdb8]/50 mt-0.5">
                            Search, filter by CR or type, or draw a random foe
                        </p>
                    </div>
                </div>
                <span className={`font-fira-sans text-xs px-2.5 py-1 rounded border font-semibold ${
                    isFull
                        ? "bg-[#a63a3a]/20 border-[#a63a3a]/60 text-[#e57373]"
                        : "bg-[#a63a3a]/10 border-[#a63a3a]/40 text-[#e57373]"
                }`}>
                    Enemies: {count}/{max}{isFull ? " · Full" : ""}
                </span>
            </div>

            <div className="px-5 py-4 space-y-3">
                {/* ── Filter row: CR chips + Type dropdown + Random button ── */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* CR filter chips */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-lora text-[10px] text-[#c5a059]/60 uppercase tracking-wider mr-0.5">CR:</span>
                        {["", "0", "1/8", "1/4", "1/2", "1", "2", "3", "4", "5", "6", "7", "8", "10", "15", "20"].map((cr) => (
                            <button
                                key={cr}
                                type="button"
                                onClick={() => setFilterCr(prev => prev === cr ? "" : cr)}
                                className={`px-2 py-0.5 rounded text-[10px] font-fira-sans font-medium border transition-all ${
                                    filterCr === cr && cr !== ""
                                        ? "bg-[#c5a059] text-[#0c0d12] border-[#c5a059] shadow-[0_0_6px_rgba(197,160,89,0.4)]"
                                        : cr === "" && filterCr === ""
                                        ? "bg-[#c5a059]/15 text-[#c5a059] border-[#c5a059]/40"
                                        : "bg-[#181a21] text-[#d1cdb8]/55 border-[#c5a059]/20 hover:border-[#c5a059]/50 hover:text-[#c5a059]"
                                }`}
                            >
                                {cr === "" ? "Any" : cr}
                            </button>
                        ))}
                    </div>

                    {/* Creature type dropdown */}
                    <div className="relative ml-auto">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="appearance-none pl-3 pr-7 py-1.5 bg-[#0e1017] border border-[#c5a059]/25 hover:border-[#c5a059]/50 focus:border-[#c5a059]/60 text-[#d1cdb8] font-lora text-xs rounded outline-none transition-colors cursor-pointer"
                        >
                            <option value="">All Types</option>
                            {["aberration","beast","celestial","construct","dragon","elemental","fey","fiend","giant","humanoid","monstrosity","ooze","plant","undead"].map(t => (
                                <option key={t} value={t} className="capitalize bg-[#181a21]">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[#c5a059]/50 pointer-events-none" />
                    </div>

                    {/* Random Enemy button */}
                    <button
                        type="button"
                        onClick={handleRandom}
                        disabled={isFull || isTotalFull || isAddingRandom}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-lora font-semibold transition-all bg-[#c5a059]/10 border-[#c5a059]/40 text-[#c5a059] hover:bg-[#c5a059]/20 hover:border-[#c5a059]/70 hover:shadow-[0_0_10px_rgba(197,160,89,0.2)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        title="Draw a random enemy matching the active CR and type filters"
                    >
                        {isAddingRandom ? (
                            <span className="w-3 h-3 border border-[#c5a059] border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Shuffle className="w-3.5 h-3.5" />
                        )}
                        <span>{isAddingRandom ? "Drawing..." : "Random Foe"}</span>
                    </button>

                    {/* Clear filters */}
                    {(filterCr !== "" || filterType !== "") && (
                        <button
                            type="button"
                            onClick={() => { setFilterCr(""); setFilterType(""); }}
                            className="flex items-center gap-1 text-[10px] font-lora text-[#d1cdb8]/40 hover:text-[#e57373] transition-colors cursor-pointer"
                        >
                            <X className="w-3 h-3" />
                            Clear filters
                        </button>
                    )}
                </div>

                {/* ── Search bar ── */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#c5a059]/50" />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                            isFull
                                ? `Enemy limit reached (${max}/${max})`
                                : isTotalFull
                                ? `Encounter capacity reached (${maxTotal}/${maxTotal})`
                                : filterCr || filterType
                                ? "Search by name within filtered results..."
                                : "Search monsters — Goblin, Dragon, Skeleton..."
                        }
                        disabled={isFull || isTotalFull}
                        className="w-full pl-9 pr-4 py-2.5 bg-[#0e1017] border border-[#c5a059]/25 hover:border-[#c5a059]/50 focus:border-[#c5a059]/70 text-[#d1cdb8] placeholder-[#d1cdb8]/30 rounded text-sm font-lora outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    {isSearching && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <span className="animate-spin block w-3.5 h-3.5 border-2 border-[#c5a059]/40 border-t-[#c5a059] rounded-full" />
                        </div>
                    )}
                </div>

                {/* Capacity warning */}
                {(isFull || isTotalFull) && (
                    <div className="text-xs font-lora text-[#c5a059] bg-[#c5a059]/8 border border-[#c5a059]/25 rounded px-3 py-2 flex items-center gap-2">
                        <span>⚠</span>
                        <span>
                            {isFull
                                ? `Enemy roster is full (max ${max}). Remove an enemy below to add another.`
                                : `Total encounter capacity reached (${maxTotal} max). Remove a participant to add more.`}
                        </span>
                    </div>
                )}

                {/* ── Search / filter results ── */}
                {(searchQuery.length > 0 || filterCr !== "" || filterType !== "") && (
                    <div className="border border-[#c5a059]/25 rounded overflow-hidden">
                        {enemies.length === 0 && !isSearching ? (
                            <div className="px-4 py-3 font-lora text-sm text-[#d1cdb8]/50 italic bg-[#0e1017]">
                                No monsters found matching those filters.
                            </div>
                        ) : (
                            <div className="divide-y divide-[#c5a059]/10 max-h-64 overflow-y-auto bg-[#0e1017]">
                                {enemies.map((enemy) => {
                                    const cannotAddEnemy = isFull || isTotalFull;
                                    return (
                                        <div
                                            key={enemy.id}
                                            onClick={() => { if (!cannotAddEnemy) onAdd(enemy); }}
                                            className={`px-4 py-3 flex justify-between items-center group transition-colors ${
                                                cannotAddEnemy
                                                    ? "opacity-40 cursor-not-allowed"
                                                    : "hover:bg-[#c5a059]/5 cursor-pointer"
                                            }`}
                                        >
                                            <div>
                                                <div className="font-lora text-sm font-semibold text-[#d1cdb8] group-hover:text-[#c5a059] transition-colors">
                                                    <MonsterHint id={enemy.id} name={enemy.name} inClickableRow />
                                                </div>
                                                <div className="font-fira-sans text-xs text-[#d1cdb8]/40 mt-0.5 flex items-center gap-2">
                                                    <span className="text-[#c5a059]/60">CR {enemy.challenge_rating}</span>
                                                    <span className="text-[#d1cdb8]/25">·</span>
                                                    <span className="capitalize">{enemy.creature_type}</span>
                                                </div>
                                            </div>
                                            <span className={`font-lora text-xs px-2.5 py-1 rounded border transition-all ${
                                                cannotAddEnemy
                                                    ? "text-[#d1cdb8]/30 border-[#d1cdb8]/10"
                                                    : "text-[#c5a059] border-[#c5a059]/30 bg-[#c5a059]/8 group-hover:bg-[#c5a059]/15 group-hover:border-[#c5a059]/60"
                                            }`}>
                                                {cannotAddEnemy ? "Full" : "+ Add"}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {searchQuery.length === 0 && filterCr === "" && filterType === "" && !isFull && !isTotalFull && (
                    <p className="font-lora text-xs text-[#d1cdb8]/35 italic py-1">
                        Select CR or type filters above, or type a monster name to browse the SRD bestiary.
                    </p>
                )}
            </div>
        </FantasyCard>
    );
}
