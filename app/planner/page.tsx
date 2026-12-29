"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, FolderOpen, Minus, Play, Plus, ScrollText, Save, Swords, Trash2, Users, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import FantasyCard from "@/components/ui/FantasyCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import DifficultyMeter, { LEVELS } from "@/components/encounters/DifficultyMeter";
import EncounterCalculator from "@/components/encounters/EncounterCalculator";
import FightSimulation from "@/components/encounters/FightSimulation";
import MonsterHint from "@/components/encounters/MonsterHint";
import MonsterPicker from "@/components/encounters/MonsterPicker";
import { charactersApi } from "@/lib/api/characters";
import { plansApi } from "@/lib/api/encounters";
import { useAuthStore } from "@/lib/stores/authStore";
import type { Character } from "@/lib/types/character";
import type { EncounterPlan, PlanDraft, PlannedMonster } from "@/lib/types/encounter";
import type { Enemy } from "@/lib/types/enemy";

const MAX_HEROES = 6;
const MAX_MONSTERS = 10;
const CLASSES = ["barbarian", "bard", "cleric", "druid", "fighter", "monk", "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard"];
const NEW_PLAN: PlanDraft = { name: "", notes: "", heroes: [], extra_levels: [], extra_classes: [], monsters: [] };
/** Keeps unsaved work while the player looks at another page */
const DRAFT_KEY = "encounterDraft";

const inputClass = "w-full px-3 py-2 bg-[#0e1017] border border-[#c5a059]/25 hover:border-[#c5a059]/50 focus:border-[#c5a059]/70 text-[#d1cdb8] placeholder-[#d1cdb8]/30 rounded text-sm font-lora outline-none transition-colors";
const buttonClass = "flex items-center justify-center gap-1.5 px-3 py-1.5 rounded border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#c5a059] hover:bg-[#c5a059]/25 font-lora text-xs font-semibold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const iconClass = "p-1.5 rounded text-[#d1cdb8]/60 hover:text-[#c5a059] hover:bg-[#c5a059]/10 cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed";

const levelOf = (hero: Character) => (hero as { total_level?: number }).total_level || hero.level || 1;
const titleOf = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const countOf = (monsters: PlannedMonster[]) => monsters.reduce((sum, monster) => sum + monster.count, 0);
/** Only what the player fills in. Work kept from before heroes had a class gets fighters */
const draftOf = ({ name, notes, heroes, extra_levels, extra_classes, monsters }: PlanDraft): PlanDraft =>
    ({ name, notes, heroes, extra_levels, extra_classes: extra_levels.map((_, i) => extra_classes?.[i] ?? "fighter"), monsters });

/** The first message in an error from the backend */
function messageOf(error: unknown, fallback: string): string {
    const data = (error as { response?: { data?: unknown } }).response?.data;
    if (!data || typeof data !== "object") return fallback;
    const first = (value: unknown): unknown =>
        value && typeof value === "object" ? first(Object.values(value).find((v) => v && Object.keys(v).length)) : value;
    return String((data as { error?: string }).error ?? first(data) ?? fallback);
}

interface Question {
    title: string;
    text: string;
    confirm: string;
    onConfirm: () => void;
}

function SectionHeader({ icon, title, subtitle, children }: { icon: React.ReactNode; title: string; subtitle: string; children?: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#c5a059]/20 bg-[radial-gradient(ellipse_at_top_left,#1a1d29_0%,#181a21_100%)]">
            <div className="flex items-center gap-2.5 text-[#c5a059]">
                {icon}
                <div>
                    <h2 className="font-cinzel-decorative text-sm font-bold tracking-wide">{title}</h2>
                    <p className="font-lora text-[10px] text-[#d1cdb8]/50 mt-0.5">{subtitle}</p>
                </div>
            </div>
            {children}
        </div>
    );
}

export default function PlannerPage() {
    const router = useRouter();
    const { isAuthenticated } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [characters, setCharacters] = useState<Character[]>([]);
    const [plans, setPlans] = useState<EncounterPlan[]>([]);
    const [planId, setPlanId] = useState<number | null>(null);
    const [draft, setDraft] = useState<PlanDraft>(NEW_PLAN);
    const [extraLevel, setExtraLevel] = useState(1);
    const [extraClass, setExtraClass] = useState("fighter");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
    const [question, setQuestion] = useState<Question | null>(null);

    const heroes = characters.filter((hero) => draft.heroes.includes(hero.id));
    const party = [...heroes.map(levelOf), ...draft.extra_levels];
    const monsterCount = countOf(draft.monsters);
    const ratings = draft.monsters.flatMap((m) => Array<string>(m.count).fill(m.challenge_rating));
    const isPartyFull = party.length >= MAX_HEROES;
    const saved = plans.find((plan) => plan.id === planId);
    const isChanged = JSON.stringify(draft) !== JSON.stringify(saved ? draftOf(saved) : NEW_PLAN);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }
        const load = async () => {
            try {
                const [characterList, planList] = await Promise.all([charactersApi.getAll(), plansApi.getAll()]);
                const own = characterList.data.results || [];
                setCharacters(own);
                setPlans(planList.data);
                const kept = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null") as { planId: number | null; draft: PlanDraft } | null;
                if (kept) {
                    setDraft({ ...draftOf(kept.draft), heroes: kept.draft.heroes.filter((id) => own.some((hero) => hero.id === id)) });
                    setPlanId(planList.data.some((plan) => plan.id === kept.planId) ? kept.planId : null);
                }
            } catch {
                setMessage({ text: "Couldn't load your heroes and plans. Please reload the page in a moment.", isError: true });
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [isAuthenticated, router]);

    useEffect(() => {
        if (!loading) sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ planId, draft }));
    }, [loading, planId, draft]);

    const change = (changes: Partial<PlanDraft>) => {
        setDraft((current) => ({ ...current, ...changes }));
        setMessage(null);
    };

    const setCount = (id: number, count: number) => change({
        monsters: draft.monsters.map((m) => (m.enemy_id === id ? { ...m, count } : m)).filter((m) => m.count > 0),
    });

    const addMonster = (enemy: Enemy) => {
        if (monsterCount >= MAX_MONSTERS) return;
        const present = draft.monsters.find((m) => m.enemy_id === enemy.id);
        if (present) {
            setCount(enemy.id, present.count + 1);
            return;
        }
        change({
            monsters: [...draft.monsters, {
                enemy_id: enemy.id, count: 1, name: enemy.name, challenge_rating: String(enemy.challenge_rating ?? ""),
                creature_type: (enemy as { creature_type?: string }).creature_type ?? "",
            }],
        });
    };

    const open = (plan: EncounterPlan | null) => {
        const show = () => {
            setPlanId(plan?.id ?? null);
            setDraft(plan ? draftOf(plan) : NEW_PLAN);
            setMessage(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
        };
        if (!isChanged) {
            show();
            return;
        }
        setQuestion({
            title: "Discard your changes?",
            text: `The changes to ${draft.name ? `"${draft.name}"` : "this encounter"} aren't saved.`,
            confirm: "Discard changes",
            onConfirm: show,
        });
    };

    /** Runs one request at a time and shows what went wrong */
    const attempt = async (fallback: string, action: () => Promise<void>) => {
        setBusy(true);
        setMessage(null);
        try {
            await action();
        } catch (error) {
            setMessage({ text: messageOf(error, fallback), isError: true });
        } finally {
            setBusy(false);
        }
    };

    const save = () => attempt("Couldn't save the plan. Please try again in a moment.", async () => {
        const { data } = await plansApi.save(planId, { ...draft, name: draft.name.trim() });
        setPlans((current) => [data, ...current.filter((plan) => plan.id !== data.id)]);
        setPlanId(data.id);
        setDraft(draftOf(data));
        setMessage({ text: `"${data.name}" is saved.`, isError: false });
    });

    const copy = (plan: EncounterPlan) => attempt("Couldn't copy the plan. Please try again in a moment.", async () => {
        const { data } = await plansApi.save(null, { ...draftOf(plan), name: `${plan.name.slice(0, 93)} (copy)` });
        setPlans((current) => [data, ...current]);
        setMessage({ text: `"${data.name}" is in your saved plans.`, isError: false });
    });

    const remove = (plan: EncounterPlan) => setQuestion({
        title: "Delete this plan?",
        text: `"${plan.name}" will be gone for good. Fights that you started from it stay.`,
        confirm: "Delete plan",
        onConfirm: () => attempt("Couldn't delete the plan. Please try again in a moment.", async () => {
            await plansApi.delete(plan.id);
            setPlans((current) => current.filter((other) => other.id !== plan.id));
            if (plan.id === planId) {
                setPlanId(null);
                setDraft(NEW_PLAN);
            }
        }),
    });

    const start = async (autoDeleteOldest = false) => {
        setBusy(true);
        setMessage(null);
        try {
            const { data } = await plansApi.start(draft, autoDeleteOldest);
            router.push(`/combat/${data.session_id}/setup`);
        } catch (error) {
            setBusy(false);
            const text = messageOf(error, "Couldn't set up the fight. Please try again in a moment.");
            const code = (error as { response?: { data?: { code?: string } } }).response?.data?.code;
            if (code !== "ACTIVE_LIMIT_REACHED" && code !== "TOTAL_LIMIT_REACHED") {
                setMessage({ text, isError: true });
                return;
            }
            setQuestion({
                title: "Battle limit reached",
                text: `${text} Would you like to delete the oldest combat and start now?`,
                confirm: "Delete oldest & start",
                onConfirm: () => start(true),
            });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0c0d12] flex items-center justify-center">
                <p className="font-lora text-[#c5a059]" role="status">Unrolling your plans...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0c0d12] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,#1a1d29_0%,#0e1017_45%,#07080b_100%)] text-slate-100">
            <Navbar />
            <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-cinzel-decorative text-2xl md:text-3xl font-bold text-[#c5a059]">Encounter Planner</h1>
                        <p className="font-lora text-sm text-[#d1cdb8]/70 mt-1">Prepare a fight for any party, and start it when you&apos;re ready.</p>
                    </div>
                    <button type="button" onClick={() => open(null)} disabled={busy} className={buttonClass}>
                        <Plus className="w-3.5 h-3.5" /> New plan
                    </button>
                </div>

                {plans.length > 0 && (
                    <FantasyCard className="p-0 overflow-hidden" glowOnHover={false}>
                        <SectionHeader icon={<ScrollText className="w-4 h-4" />} title="Saved Plans" subtitle="Only you can see these" />
                        <ul aria-label="Saved plans" className="px-5 py-4 space-y-2 max-h-80 overflow-y-auto">
                            {plans.map((plan) => (
                                <li
                                    key={plan.id}
                                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border bg-[#0c0d12]/60 ${plan.id === planId ? "border-[#c5a059]/70" : "border-[#c5a059]/20"}`}
                                >
                                    <div className="min-w-0 font-lora">
                                        <p className="text-sm font-semibold text-[#d1cdb8] truncate">
                                            {plan.name}
                                        </p>
                                        <p className="text-[11px] text-[#d1cdb8]/50 truncate">
                                            {plan.difficulty && <><span className={`font-semibold ${LEVELS[plan.difficulty].text}`}>{LEVELS[plan.difficulty].label}</span> · </>}
                                            {plan.party.length === 1 ? "1 hero" : `${plan.party.length} heroes`}
                                            {" · "}
                                            {plan.monsters.map((m) => `${m.count} × ${m.name}`).join(", ") || "No monsters yet"}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                        <button type="button" onClick={() => open(plan)} disabled={busy} aria-label={`Open ${plan.name}`} title="Open" className={iconClass}><FolderOpen className="w-4 h-4" /></button>
                                        <button type="button" onClick={() => copy(plan)} disabled={busy} aria-label={`Copy ${plan.name}`} title="Copy" className={iconClass}><Copy className="w-4 h-4" /></button>
                                        <button type="button" onClick={() => remove(plan)} disabled={busy} aria-label={`Delete ${plan.name}`} title="Delete" className={`${iconClass} hover:text-[#e57373]`}><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </FantasyCard>
                )}

                <FantasyCard className="p-0 overflow-hidden" glowOnHover={false}>
                    <SectionHeader icon={<Users className="w-4 h-4" />} title="Party" subtitle="Your own heroes, or a class and level">
                        <span className="font-fira-sans text-xs text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/25 px-2.5 py-1 rounded font-semibold">
                            Heroes: {party.length}/{MAX_HEROES}
                        </span>
                    </SectionHeader>
                    <div className="px-5 py-4 space-y-4">
                        {characters.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
                                {characters.map((hero) => {
                                    const isPicked = draft.heroes.includes(hero.id);
                                    return (
                                        <button
                                            key={hero.id}
                                            type="button"
                                            aria-pressed={isPicked}
                                            disabled={!isPicked && isPartyFull}
                                            onClick={() => change({ heroes: isPicked ? draft.heroes.filter((id) => id !== hero.id) : [...draft.heroes, hero.id].sort((a, b) => a - b) })}
                                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded border text-left font-lora text-sm cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                                                isPicked ? "border-[#c5a059] bg-[#c5a059]/15 text-[#c5a059]" : "border-[#c5a059]/20 bg-[#0e1017] text-[#d1cdb8] hover:border-[#c5a059]/50"
                                            }`}
                                        >
                                            <span className="truncate">{hero.name}</span>
                                            <span className="flex items-center gap-1 shrink-0 font-fira-sans text-[11px] opacity-70">
                                                Lvl {levelOf(hero)} {isPicked && <Check className="w-3.5 h-3.5" />}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                            <label htmlFor="extra-level" className="font-lora text-xs text-[#d1cdb8]/70">Add a hero by level:</label>
                            <select id="extra-level" value={extraLevel} onChange={(e) => setExtraLevel(Number(e.target.value))} className="px-2 py-1.5 bg-[#0e1017] border border-[#c5a059]/25 text-[#d1cdb8] font-lora text-xs rounded outline-none cursor-pointer">
                                {Array.from({ length: 20 }, (_, i) => <option key={i + 1} value={i + 1}>Level {i + 1}</option>)}
                            </select>
                            <select aria-label="Class" value={extraClass} onChange={(e) => setExtraClass(e.target.value)} className="px-2 py-1.5 bg-[#0e1017] border border-[#c5a059]/25 text-[#d1cdb8] font-lora text-xs rounded outline-none cursor-pointer capitalize">
                                {CLASSES.map((name) => <option key={name} value={name}>{titleOf(name)}</option>)}
                            </select>
                            <button type="button" disabled={isPartyFull} onClick={() => change({ extra_levels: [...draft.extra_levels, extraLevel], extra_classes: [...draft.extra_classes, extraClass] })} className={buttonClass}>
                                <Plus className="w-3.5 h-3.5" /> Add hero
                            </button>
                            {draft.extra_levels.map((level, index) => (
                                <span key={index} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full border border-[#22c55e]/30 bg-[#22c55e]/10 text-[#d1cdb8] font-lora text-xs">
                                    Level {level} {titleOf(draft.extra_classes[index])}
                                    <button type="button" aria-label={`Remove level ${level} ${draft.extra_classes[index]}`} onClick={() => change({ extra_levels: draft.extra_levels.filter((_, i) => i !== index), extra_classes: draft.extra_classes.filter((_, i) => i !== index) })} className="p-0.5 rounded-full hover:text-[#e57373] cursor-pointer">
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                </FantasyCard>

                <EncounterCalculator
                    party={party}
                    useLabel={monsterCount > 0 ? "Replace monsters" : "Add to plan"}
                    onUse={async (suggestion) => change({
                        monsters: suggestion.monsters.map(({ enemy_id, count, name, challenge_rating, creature_type }) =>
                            ({ enemy_id, count, name, challenge_rating, creature_type })),
                    })}
                />

                <MonsterPicker
                    count={monsterCount}
                    max={MAX_MONSTERS}
                    isTotalFull={false}
                    maxTotal={MAX_HEROES + MAX_MONSTERS}
                    onAdd={addMonster}
                    onError={(text) => setMessage({ text, isError: true })}
                />

                <FantasyCard className="p-0 overflow-hidden" glowOnHover={false}>
                    <SectionHeader icon={<Swords className="w-4 h-4" />} title="Your Encounter" subtitle={saved ? `Saved as "${saved.name}"${isChanged ? ", with unsaved changes" : ""}` : "Not saved yet"}>
                        <span className="font-fira-sans text-xs text-[#e57373] bg-[#a63a3a]/10 border border-[#a63a3a]/40 px-2.5 py-1 rounded font-semibold">
                            Monsters: {monsterCount}/{MAX_MONSTERS}
                        </span>
                    </SectionHeader>
                    <div className="px-5 py-4 space-y-4">
                        {draft.monsters.length === 0 ? (
                            <p className="font-lora text-sm text-[#d1cdb8]/50 italic">No monsters yet. Take a suggestion, or search for some above.</p>
                        ) : (
                            <>
                                <DifficultyMeter party={party} challengeRatings={ratings} />
                                <ul aria-label="Monsters in this plan" className="space-y-2">
                                    {draft.monsters.map((monster) => (
                                        <li key={monster.enemy_id} className="flex items-center justify-between gap-3 px-4 py-2 rounded bg-[#a63a3a]/5 border border-[#a63a3a]/25">
                                            <span className="min-w-0 truncate font-lora text-sm font-semibold text-[#d1cdb8]">
                                                <MonsterHint id={monster.enemy_id} name={monster.name} /> <span className="font-fira-sans text-[11px] font-normal text-[#c5a059]/70">CR {monster.challenge_rating}</span>
                                            </span>
                                            <span className="flex items-center gap-1 shrink-0 font-fira-sans text-sm">
                                                <button type="button" aria-label={`One ${monster.name} fewer`} onClick={() => setCount(monster.enemy_id, monster.count - 1)} className={iconClass}><Minus className="w-3.5 h-3.5" /></button>
                                                <span className="w-6 text-center">{monster.count}</span>
                                                <button type="button" aria-label={`One ${monster.name} more`} disabled={monsterCount >= MAX_MONSTERS} onClick={() => setCount(monster.enemy_id, monster.count + 1)} className={iconClass}><Plus className="w-3.5 h-3.5" /></button>
                                                <button type="button" aria-label={`Remove ${monster.name}`} onClick={() => setCount(monster.enemy_id, 0)} className={`${iconClass} hover:text-[#e57373]`}><Trash2 className="w-3.5 h-3.5" /></button>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}

                        {draft.monsters.length > 0 && party.length > 0 && <FightSimulation draft={draft} />}

                        <div className="space-y-3 pt-2 border-t border-[#c5a059]/15">
                            <label className="block font-lora text-xs text-[#d1cdb8]/70 space-y-1">
                                <span>Name</span>
                                <input value={draft.name} maxLength={100} onChange={(e) => change({ name: e.target.value })} placeholder="Ambush at the bridge" className={inputClass} />
                            </label>
                            <label className="block font-lora text-xs text-[#d1cdb8]/70 space-y-1">
                                <span>Notes</span>
                                <textarea value={draft.notes} maxLength={2000} rows={3} onChange={(e) => change({ notes: e.target.value })} placeholder="Where it happens, tactics, treasure..." className={inputClass} />
                            </label>
                        </div>

                        {message && (
                            <p role={message.isError ? "alert" : "status"} className={`font-lora text-sm ${message.isError ? "text-[#e57373]" : "text-emerald-400"}`}>{message.text}</p>
                        )}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <button type="button" onClick={save} disabled={busy || !draft.name.trim() || (!!saved && !isChanged)} className={`${buttonClass} flex-1 py-2.5 text-sm`}>
                                <Save className="w-4 h-4" /> {saved ? "Save changes" : "Save plan"}
                            </button>
                            <button type="button" onClick={() => start()} disabled={busy || monsterCount === 0} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded bg-[#c5a059] hover:bg-[#d6b16a] text-[#0c0d12] font-lora text-sm font-bold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                                <Play className="w-4 h-4 fill-current" /> Set up this fight
                            </button>
                        </div>
                        {draft.extra_levels.length > 0 && (
                            <p className="font-lora text-[11px] text-[#d1cdb8]/50 italic">Heroes added by level count for the difficulty and the simulation. For the real fight, you pick your own characters on the next page.</p>
                        )}
                    </div>
                </FantasyCard>
            </main>

            <Dialog open={!!question} onOpenChange={(isOpen) => { if (!isOpen) setQuestion(null); }}>
                <DialogContent className="max-w-md bg-[#10121a] border border-[#c5a059]/40 text-slate-100 p-6">
                    <DialogHeader className="space-y-2">
                        <DialogTitle className="font-cinzel-decorative text-xl text-[#c5a059]">{question?.title}</DialogTitle>
                        <DialogDescription className="font-lora text-sm text-[#d1cdb8]/85 leading-relaxed">{question?.text}</DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col sm:flex-row justify-end gap-3 mt-4 font-lora">
                        <Button type="button" variant="outline" onClick={() => setQuestion(null)} className="bg-[#181a24] border-[#c5a059]/40 text-[#d1cdb8] hover:bg-[#202330] hover:text-white">
                            Cancel
                        </Button>
                        <Button type="button" onClick={() => { question?.onConfirm(); setQuestion(null); }} className="bg-gradient-to-r from-[#c5a059] to-[#d6b16a] text-[#0c0d12] hover:brightness-110 font-bold">
                            {question?.confirm}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
