"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface HintPopoverProps {
    name: string;
    /** In a row that does something itself on a click: a mouse click goes to the row, as hovering already shows the card */
    inClickableRow?: boolean;
    /** Called when the card opens, to load what it shows */
    onShow?: () => void;
    /** A button below the text, which closes the card */
    button?: { label: string; onClick: () => void };
    children: ReactNode;
}

/** A name that shows a card about it: on hover with a mouse, and on a tap or key press. */
export default function HintPopover({ name, inClickableRow = false, onShow, button, children }: HintPopoverProps) {
    const [isOpen, setIsOpen] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const byKeyboard = useRef(false);

    useEffect(() => () => clearTimeout(timer.current), []);

    const show = () => {
        clearTimeout(timer.current);
        setIsOpen(true);
        onShow?.();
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
                <div className="min-h-0 overflow-y-auto space-y-2">{children}</div>
                {button && (
                    <button
                        type="button"
                        onClick={() => { hide(); button.onClick(); }}
                        className="shrink-0 w-full py-1.5 rounded border border-[#c5a059]/40 bg-[#c5a059]/10 text-[#c5a059] hover:bg-[#c5a059]/25 font-semibold cursor-pointer transition-colors"
                    >
                        {button.label}
                    </button>
                )}
            </PopoverContent>
        </Popover>
    );
}
