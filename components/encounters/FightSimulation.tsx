"use client";

import { useState } from "react";
import { Dices, Lightbulb } from "lucide-react";
import { plansApi } from "@/lib/api/encounters";
import type { PlanDraft, SimulationReport } from "@/lib/types/encounter";

const number = (value: number | null) => (value === null ? "–" : String(value));
const percent = (value: number | null) => (value === null ? "–" : `${value}%`);

interface TableProps {
    title: string;
    hint?: string;
    columns: string[];
    rows: { name: string; note?: string; cells: string[] }[];
}

function Table({ title, hint, columns, rows }: TableProps) {
    return (
        <div>
            <h4 className="font-cinzel text-xs font-semibold text-[#c5a059]">{title}</h4>
            {hint && <p className="font-lora text-[11px] text-[#d1cdb8]/60">{hint}</p>}
            <div className="overflow-x-auto mt-1.5">
                <table aria-label={title} className="w-full text-xs font-lora text-[#d1cdb8]">
                    <thead>
                        <tr className="text-[11px] text-[#d1cdb8]/60">
                            <th scope="col" className="sr-only">Name</th>
                            {columns.map((column, i) => (
                                <th key={i} scope="col" className="px-1 sm:px-2 pb-1 text-right font-normal align-bottom">{column}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, i) => (
                            <tr key={i} className="border-t border-[#c5a059]/15">
                                <th scope="row" className="py-1.5 pr-2 text-left font-semibold min-w-20">
                                    {row.name}
                                    {row.note && <span className="block text-[10px] font-normal text-[#d1cdb8]/60">{row.note}</span>}
                                </th>
                                {row.cells.map((cell, j) => <td key={j} className="px-1 sm:px-2 py-1.5 text-right font-fira-sans tabular-nums">{cell}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function Report({ report }: { report: SimulationReport }) {
    const { heroes, monsters } = report;
    const monsterNames = monsters.map((m) => m.name);
    const hasTypical = heroes.some((hero) => hero.typical);
    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <p className="font-lora text-sm text-[#d1cdb8]">
                    The party wins about <strong className="font-fira-sans text-3xl font-semibold text-[#f0e6c8] mx-1">{report.win_rate}%</strong> of the time
                </p>
                <div className="h-2 rounded-full bg-[#0c0d12] border border-[#c5a059]/25" aria-hidden="true">
                    <div className="h-full rounded-full bg-[#c5a059]" style={{ width: `${report.win_rate}%` }} />
                </div>
                <p className="font-lora text-[11px] text-[#d1cdb8]/60">
                    {report.fights} simulated fights of {report.rounds} rounds on average. Luck alone can move this by {report.margin} points.
                    {report.undecided > 0 && ` In ${report.undecided}% of them, nobody had won after 30 rounds.`}
                </p>
            </div>

            {report.remarks.length > 0 && (
                <ul aria-label="Remarks" className="space-y-1.5">
                    {report.remarks.map((remark) => (
                        <li key={remark} className="flex gap-2 font-lora text-sm text-[#d1cdb8]">
                            <Lightbulb className="w-4 h-4 mt-0.5 shrink-0 text-[#c5a059]" aria-hidden="true" /> {remark}
                        </li>
                    ))}
                </ul>
            )}

            <Table
                title="Heroes"
                hint="Damage per round. Damage taken and healing are for a whole fight. Down: how often they are knocked out."
                columns={["Damage", "Hits", "Taken", "Healing", "Down"]}
                rows={heroes.map((hero) => ({
                    name: hero.name, note: `Level ${hero.level} ${hero.class}`,
                    cells: [number(hero.damage), percent(hero.hit_chance), number(hero.taken), number(hero.healed), percent(hero.drops)],
                }))}
            />
            <Table
                title="Monsters"
                hint="Damage per round is for each one. Rounds up: how long one stays standing. Knockouts are for the whole group, per fight."
                columns={["Damage", "Hits", "Rounds up", "Knockouts"]}
                rows={monsters.map((monster) => ({
                    name: monster.name, note: `× ${monster.count}`,
                    cells: [number(monster.damage), percent(monster.hit_chance), number(monster.rounds_up), number(monster.knockouts)],
                }))}
            />
            <div className="grid gap-5 md:grid-cols-2">
                <Table
                    title="Damage to monsters"
                    hint="Per round spent on that monster"
                    columns={monsterNames}
                    rows={heroes.map((hero) => ({ name: hero.name, cells: hero.damage_to.map(number) }))}
                />
                <Table
                    title="Damage to heroes"
                    hint="By one monster, per round spent on that hero"
                    columns={monsterNames}
                    rows={heroes.map((hero, i) => ({ name: hero.name, cells: monsters.map((monster) => number(monster.damage_to[i])) }))}
                />
            </div>

            <p className="font-lora text-[11px] text-[#d1cdb8]/60 leading-relaxed">
                This is a rough estimate. Everyone starts rested, and the simulation leaves out positions, walls, most conditions and clever play.
                Damage isn&apos;t everything: a hero who protects or controls does more than these numbers show.
                {hasTypical && " Heroes added by level have typical numbers for their class, and no magic items."}
            </p>
        </div>
    );
}

/** Plays the planned fight many times and shows how it usually goes. */
export default function FightSimulation({ draft }: { draft: PlanDraft }) {
    const [result, setResult] = useState<{ key: string; report: SimulationReport } | null>(null);
    const [isRunning, setIsRunning] = useState(false);
    const [error, setError] = useState("");
    const key = JSON.stringify([draft.heroes, draft.extra_levels, draft.extra_classes, draft.monsters.map((m) => [m.enemy_id, m.count])]);
    const isOutdated = !!result && result.key !== key;

    const simulate = async () => {
        setIsRunning(true);
        setError("");
        try {
            const { data } = await plansApi.simulate(draft);
            setResult({ key, report: data });
        } catch (failure) {
            const isTooOften = (failure as { response?: { status?: number } }).response?.status === 429;
            setError(isTooOften ? "That's a lot of fights. Please wait a minute." : "Couldn't simulate the fight. Please try again in a moment.");
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <section aria-label="Fight simulation" className="space-y-4 pt-3 border-t border-[#c5a059]/15">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-lora text-xs text-[#d1cdb8]/70">
                    {isOutdated ? "You changed the fight since this simulation." : "How would this fight go? Play it 200 times to find out."}
                </p>
                <button
                    type="button"
                    onClick={simulate}
                    disabled={isRunning}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#c5a059] hover:bg-[#c5a059]/25 font-lora text-xs font-semibold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <Dices className="w-4 h-4" /> {isRunning ? "Simulating..." : result ? "Simulate again" : "Simulate this fight"}
                </button>
            </div>
            {error && <p role="alert" className="font-lora text-sm text-[#e57373]">{error}</p>}
            {result && <div className={`transition-opacity ${isOutdated || isRunning ? "opacity-50" : ""}`}><Report report={result.report} /></div>}
        </section>
    );
}
