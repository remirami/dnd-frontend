/** Whether an item's effects work in fights: all, part or none of them. Null for ordinary items. */
export type WorksInFights = "all" | "part" | "none" | null;

export interface ItemDetails {
    id: number;
    name: string;
    description: string;
    weight: string | number;
    rarity: string;
    rarity_display?: string;
    is_magical?: boolean;
    item_type?: string;
    requires_attunement?: boolean;
    attunement_by?: string;
    price?: string | null;
    in_fights?: WorksInFights;
    /** What drinking it does in a fight, for potions that can be used there */
    drink?: string | null;
    /** What a magic weapon, armor or ring does in a fight while it's equipped */
    power?: string | null;
    /** How a flask, net or poison is used in a fight, and what it does there */
    supply?: { how: "throw" | "coat"; text: string } | null;
    /** The damage types that its owner can choose from */
    type_choices?: string[];
    category?: { name: string } | null;
    properties?: { name: string }[];
    magic?: {
        bonus_to_hit: number;
        bonus_to_damage: number;
        bonus_to_ac: number;
        bonus_to_saves: number;
        charges: number | null;
        recharge: string;
    } | null;
    // Weapons
    weapon_type_display?: string;
    damage_dice?: string;
    versatile_damage?: string;
    damage_type?: string | null;
    range_normal?: number;
    range_long?: number;
    mastery_property?: string;
    // Armor
    armor_type?: string;
    armor_type_display?: string;
    base_ac?: number;
    max_dex_bonus?: number | null;
    min_strength?: number;
    stealth_disadvantage?: boolean;
}

/** An item to browse, with all the versions it comes in, such as a +1 version of every weapon */
export interface CatalogEntry {
    name: string;
    kind: string;
    /** "ordinary" for items that aren't magical */
    rarity: string;
    requires_attunement: boolean;
    summary: string;
    in_fights: WorksInFights;
    versions: { id: number; name: string; price: string | null }[];
}
