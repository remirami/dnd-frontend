"use client";

import { useState } from "react";

const PREVIEW_LENGTH = 320;

/** The text of a feature. Long rules texts start shortened. */
export function FeatureDescription({ text }: { text?: string }) {
    const [expanded, setExpanded] = useState(false);
    const full = text ?? "";
    const isLong = full.length > PREVIEW_LENGTH + 80;
    const preview = full.slice(0, full.lastIndexOf(" ", PREVIEW_LENGTH));

    return (
        <div className="text-xs sm:text-sm text-[#d1cdb8]/80 leading-relaxed">
            <p className="whitespace-pre-line">{isLong && !expanded ? `${preview}…` : full}</p>
            {isLong && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                    className="mt-1 text-xs text-[#c5a059] hover:text-[#e0bc75] underline cursor-pointer"
                >
                    {expanded ? "Show less" : "Show more"}
                </button>
            )}
        </div>
    );
}
