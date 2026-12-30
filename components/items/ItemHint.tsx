"use client";

import { useState } from "react";
import ItemCard from "@/components/items/ItemCard";
import HintPopover from "@/components/ui/HintPopover";
import { loadItem } from "@/lib/api/items";
import type { ItemDetails } from "@/lib/types/item";

interface ItemHintProps {
    id: number;
    name: string;
    /** In a row that does something itself on a click */
    inClickableRow?: boolean;
}

/** An item's name that shows what it is and does: on hover with a mouse, and on a tap or key press. */
export default function ItemHint({ id, name, inClickableRow }: ItemHintProps) {
    const [item, setItem] = useState<ItemDetails | null>(null);
    const [failed, setFailed] = useState(false);

    return (
        <HintPopover
            name={name}
            inClickableRow={inClickableRow}
            onShow={() => {
                setFailed(false);
                loadItem(id).then(setItem, () => setFailed(true));
            }}
        >
            {item ? <ItemCard item={item} /> : (
                <p role={failed ? "alert" : "status"} className="italic text-[#d1cdb8]/60">
                    {failed ? "Couldn't load this item. Try again in a moment." : "Loading..."}
                </p>
            )}
        </HintPopover>
    );
}
