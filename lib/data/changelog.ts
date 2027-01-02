export type ChangelogCategory = "feature" | "combat" | "character" | "spell" | "fix" | "ui";

export interface ChangelogItem {
    id: string;
    title: string;
    description: string;
    category: ChangelogCategory;
    details?: string[];
}

export interface ReleaseVersion {
    version: string;
    date: string;
    title: string;
    tag?: "Latest" | "Major" | "Patch";
    summary: string;
    items: ChangelogItem[];
}

export const CURRENT_VERSION = "v1.31.0";

export const CHANGELOG_DATA: ReleaseVersion[] = [
    {
        version: "v1.31.0",
        date: "January 2, 2027",
        title: "Scrolls and Flasks",
        tag: "Latest",
        summary: "Cast spells from scrolls, and throw acid, fire and nets at your enemies.",
        items: [
            {
                id: "spell-scrolls",
                title: "Spell Scrolls",
                description: "Choose a spell for each scroll in your inventory, then cast it once from your spellbook in a fight without a spell slot. The spell has to be on your class's list. A spell that's too difficult for you needs an ability check.",
                category: "spell",
            },
            {
                id: "throw-supplies",
                title: "Things to throw",
                description: "Throw Acid, Alchemist's Fire, Holy Water, Oil or a Net in place of an attack. You'll find them under Consumables in a fight.",
                category: "combat",
            },
            {
                id: "poison-antitoxin",
                title: "Basic Poison and Antitoxin",
                description: "Coat your weapon with poison, or drink Antitoxin for a better chance against being Poisoned.",
                category: "combat",
            },
            {
                id: "necklace-of-fireballs",
                title: "Necklace of Fireballs",
                description: "Throw its beads from your spellbook. They don't come back.",
                category: "combat",
            },
        ],
    },
    {
        version: "v1.30.0",
        date: "December 31, 2026",
        title: "Wands at the Ready",
        summary: "Wands and staffs cast their spells in fights, using charges.",
        items: [
            {
                id: "item-spells",
                title: "Spells from wands and staffs",
                description: "Equip a Wand of Fireballs, a Staff of Healing or another magic item, and cast its spells from your spellbook in a fight. They use charges in place of spell slots, and you don't need to know the spell.",
                category: "combat",
            },
            {
                id: "item-powers",
                title: "Powers with charges",
                description: "The Wand of Paralysis, Staff of Striking, Staff of Thunder and Lightning, Dagger of Venom and Mace of Terror have buttons for their powers.",
                category: "combat",
            },
            {
                id: "charges",
                title: "Charges come back",
                description: "Items regain charges after a long rest and after a fight. Be careful with the last one: some items can be destroyed by it.",
                category: "character",
            },
        ],
    },
    {
        version: "v1.29.0",
        date: "December 30, 2026",
        title: "Blades of Legend",
        summary: "Magic weapons, armor and shields use their special powers in fights.",
        items: [
            {
                id: "magic-weapons",
                title: "Special weapons",
                description: "Weapons such as Flame Tongue, Frost Brand, Holy Avenger, Dragon Slayer and Vorpal Sword now do what their description says. Light a Flame Tongue or swear an Oathbow's enemy with a button in the fight.",
                category: "combat",
            },
            {
                id: "magic-armor",
                title: "Special armor and shields",
                description: "Adamantine Armor stops critical hits, a Spellguard Shield helps against spells, and more.",
                category: "combat",
            },
            {
                id: "damage-type-choice",
                title: "Choose what your armor resists",
                description: "Open Armor of Resistance, Dragon Scale Mail or a Ring of Resistance in your inventory to choose its damage type.",
                category: "character",
            },
        ],
    },
    {
        version: "v1.28.0",
        date: "December 30, 2026",
        title: "Bottoms Up",
        summary: "Potions work in fights.",
        items: [
            {
                id: "potions",
                title: "Potions in fights",
                description: "Drink the potions in your inventory during a fight, such as Speed, Giant Strength, Invisibility and Resistance, or give one to an ally next to you.",
                category: "feature",
            },
            {
                id: "potion-rules",
                title: "SRD 5.2 potion rules",
                description: "A potion now takes a Bonus Action instead of an action, and you need to own it. The free healing potion for everyone is gone.",
                category: "combat",
            },
            {
                id: "lasting-buffs",
                title: "Haste, Invisibility and False Life",
                description: "Haste now doubles your speed, Invisibility ends when you attack or cast a spell, and temporary hit points from spells absorb damage.",
                category: "fix",
            },
        ],
    },
    {
        version: "v1.27.0",
        date: "December 30, 2026",
        title: "Browse the Treasury",
        summary: "A page with every item, and a card for each one.",
        items: [
            {
                id: "items-page",
                title: "Items page",
                description: "Filter all items by type and rarity, read what they do, and add them to a character. An item with many versions, such as a Flame Tongue, is listed once.",
                category: "feature",
            },
            {
                id: "item-cards",
                title: "Item cards",
                description: "Point at an item in your inventory, or tap its name, to see its numbers and description. It also says whether its magic works in fights yet.",
                category: "ui",
            },
        ],
    },
    {
        version: "v1.26.0",
        date: "December 30, 2026",
        title: "All the Gear and Treasure",
        summary: "Over 1,000 official SRD 5.2 items to add to your characters.",
        items: [
            {
                id: "srd-items",
                title: "Every SRD 5.2 item",
                description: "Search your inventory for weapons, armor, gear, tools, potions, scrolls and magic items, such as a Longsword +1. Their bonuses to armor class, saves, attacks and damage work right away. Most other magic powers don't have an effect in fights yet.",
                category: "feature",
            },
            {
                id: "belt-slot",
                title: "A place for belts",
                description: "Belts, bracers, robes and other worn items no longer take up a hand.",
                category: "fix",
            },
        ],
    },
    {
        version: "v1.25.2",
        date: "December 30, 2026",
        title: "Clearer Feature Choices",
        summary: "Choosing options for a class feature works as you'd expect.",
        items: [
            {
                id: "feature-choice-checkbox",
                title: "Checkboxes and messages for feature choices",
                description: "Clicking a checkbox now selects the option, and a message says whether your choices were saved.",
                category: "fix",
            },
        ],
    },
    {
        version: "v1.25.1",
        date: "December 30, 2026",
        title: "Monster Cards Everywhere",
        summary: "Look up a monster before you add it to a fight.",
        items: [
            {
                id: "monster-hint-search",
                title: "Monster cards in the search and the roster",
                description: "Point at or tap a monster in the search results or the encounter roster to see what it can do.",
                category: "ui",
            },
        ],
    },
    {
        version: "v1.25.0",
        date: "December 30, 2026",
        title: "Monsters at a Glance",
        summary: "Point at or tap a monster in a suggestion or plan to see what it can do.",
        items: [
            {
                id: "monster-hint",
                title: "Monster cards in suggestions and plans",
                description: "A small card shows a monster's armor class, hit points, defenses, attacks and spells, and opens its full stat block.",
                category: "feature",
            },
            {
                id: "statblock-damage",
                title: "Damage types shown once",
                description: "Stat blocks no longer repeat a damage type, such as \"piercing piercing\".",
                category: "fix",
            },
        ],
    },
    {
        version: "v1.24.1",
        date: "December 29, 2026",
        title: "The Budget, Explained",
        summary: "Point at or tap the budget of an encounter to see what it means.",
        items: [
            {
                id: "budget-hint",
                title: "What the encounter budget means",
                description: "Suggested encounters and the difficulty meter now explain the XP budget, with your party's own numbers.",
                category: "ui",
            },
            {
                id: "suggestion-labels",
                title: "Clearer choices for suggestions",
                description: "Difficulty, style and monster type now have labels, and each difficulty says what to expect.",
                category: "ui",
            },
        ],
    },
    {
        version: "v1.24.0",
        date: "December 28, 2026",
        title: "Fight Simulation",
        summary: "See how often your party would win a planned fight, and why.",
        items: [
            {
                id: "fight-simulation",
                title: "Simulate a planned fight",
                description: "The Planner plays your fight up to 200 times and shows how often the party wins. It's an estimate, without positions and most conditions.",
                category: "feature",
                details: [
                    "Damage, hit chance, healing and knockouts for every hero and monster",
                    "Who hurts whom, and remarks such as which monster is immune to your favourite spell",
                    "Your own heroes fight with their real weapons, spells and hit points",
                    "Heroes added by level now have a class too",
                ],
            },
        ],
    },
    {
        version: "v1.23.0",
        date: "December 28, 2026",
        title: "Encounter Planner",
        summary: "Prepare fights ahead of time on the new Planner page, and start them when you're ready.",
        items: [
            {
                id: "encounter-planner",
                title: "Encounter Planner",
                description: "Build a fight for any party, with suggestions and the difficulty meter, and save it for later.",
                category: "feature",
                details: [
                    "Use your own heroes, or just enter their levels",
                    "Save up to 50 plans with notes, and copy or change them",
                    "Set up a real fight from a plan with one click",
                ],
            },
        ],
    },
    {
        version: "v1.22.0",
        date: "December 28, 2026",
        title: "Encounter Calculator",
        summary: "The fight setup page suggests monsters that suit your party, and shows how hard a fight is before you start it.",
        items: [
            {
                id: "encounter-calculator",
                title: "Suggest an Encounter",
                description: "Pick your heroes and a difficulty, and get fights by the SRD 5.2 rules. One click puts the monsters in your fight.",
                category: "feature",
                details: [
                    "Choose one boss, a boss with helpers, a small group or many monsters",
                    "Filter by monster type, such as undead or dragons",
                    "Labels warn about monsters above your level and dangerous spells",
                ],
            },
            {
                id: "difficulty-meter",
                title: "Difficulty Meter",
                description: "The encounter roster rates any fight from Trivial to Beyond High, also with monsters you picked yourself.",
                category: "feature",
            },
        ],
    },
    {
        version: "v1.21.0",
        date: "December 28, 2026",
        title: "Walls and Animated Objects",
        summary: "Wall spells stand as straight walls on the battlefield, and more high-level spells keep their full SRD 5.2 effect.",
        items: [
            {
                id: "straight-walls",
                title: "Real Walls",
                description: "Blade Barrier and the Walls of Fire, Ice, Thorns, Force and Wind are straight. While aiming, Turn Wall chooses whether the wall stands across your line of sight or runs along it.",
                category: "spell",
                details: [
                    "Wall of Fire also burns whoever ends their turn within 10 feet behind it",
                    "Nothing gets through a Wall of Force",
                    "Prismatic Wall blinds nearby foes, and its layers harm whoever goes through",
                ],
            },
            {
                id: "animate-objects",
                title: "Animate Objects",
                description: "Bring several objects to life. One Bonus Action sends them all at a target.",
                category: "spell",
            },
            {
                id: "protective-auras",
                title: "Shells and Auras",
                description: "Antilife Shell, Aura of Life and Mind Blank protect as the rules say.",
                category: "spell",
            },
        ],
    },
    {
        version: "v1.20.0",
        date: "December 24, 2026",
        title: "Monsters Cast Their Spells",
        summary: "Monsters use the spells in their SRD 5.2 stat blocks by the same rules as players, and the last lasting spells work.",
        items: [
            {
                id: "monster-spellcasting",
                title: "Monster Spellcasting",
                description: "Mages, dragons, priests and other casters choose from their own spells, with their own save DC, daily uses, concentration and lasting effects.",
                category: "combat",
                details: [
                    "Healing Word, Misty Step and Spiritual Weapon as Bonus Actions",
                    "Shield and Counterspell as Reactions",
                    "Spells as Legendary Actions, and in place of one of a dragon's attacks",
                ],
            },
            {
                id: "charmed-by",
                title: "Charmed Creatures",
                description: "A creature charmed by a spell can't attack or harm the one who charmed it.",
                category: "combat",
            },
            {
                id: "last-lasting-spells",
                title: "Mazes, Hands and Gusts",
                description: "Maze, Banishment, Arcane Hand, Gust of Wind, Wall of Ice, Resilient Sphere, Dragon's Breath, Warding Bond and others keep their effect.",
                category: "spell",
            },
        ],
    },
    {
        version: "v1.19.0",
        date: "December 24, 2026",
        title: "More Spells That Last",
        summary: "More SRD 5.2 spells keep their full effect after the turn they are cast.",
        items: [
            {
                id: "more-lasting-spells",
                title: "Curses, Confusion and Hot Metal",
                description: "Bestow Curse lets you choose its effect, Confusion decides what its targets do, and Heat Metal, Ray of Enfeeblement and Phantasmal Force last.",
                category: "spell",
            },
            {
                id: "conjured-spirits",
                title: "Conjured Spirits",
                description: "The Conjure spells and Guardian of Faith now bring the spirits of SRD 5.2 instead of single creatures.",
                category: "spell",
            },
            {
                id: "greater-areas",
                title: "Walls, Storms and Silence",
                description: "Blade Barrier, Wall of Thorns, Earthquake, Storm of Vengeance, Silence and Holy Aura work for as long as they last.",
                category: "spell",
            },
        ],
    },
    {
        version: "v1.18.0",
        date: "December 23, 2026",
        title: "Spells That Last",
        summary: "Spells now keep working after the turn they are cast, as in SRD 5.2.",
        items: [
            {
                id: "lasting-spell-effects",
                title: "Lasting Spell Effects",
                description: "Burning, later damage and conditions go on until a saving throw, the spell's time or the caster's concentration ends them.",
                category: "spell",
            },
            {
                id: "spell-areas",
                title: "Spell Areas",
                description: "Moonbeam, Web, Spirit Guardians and other areas affect creatures that enter them or stay in them.",
                category: "spell",
            },
            {
                id: "repeatable-spells",
                title: "Using a Spell Again",
                description: "Call Lightning, Moonbeam, Sunbeam and similar spells can be used on later turns without another slot.",
                category: "spell",
            },
        ],
    },
    {
        version: "v1.17.0",
        date: "October 22, 2026",
        title: "Magic Item Mechanics, Equipment Stat Overrides, Attunement Engine & AC Bonuses",
        summary: "Transformed static, descriptive magic items into active gameplay mechanics. Implemented dynamic AC calculations from magical armors, shields, and protective accessories; ability score overrides (Amulet of Health, Gauntlets of Ogre Power, Headband of Intellect, Belts of Giant Strength); strict 5e attunement enforcement across combat and inventory; corrected 252 misclassified database items; and added live combat property badges across the inventory UI and paperdoll.",
        items: [
            {
                id: "1.17.0-1",
                title: "🛡️ Magic AC Bonuses & Dynamic Inventory Recalculation",
                description: "Equipping magic armors, shields, rings, and cloaks now dynamically modifies character AC and combat stats.",
                category: "character",
                details: [
                    "Magic Armor & Shields: Equipped +1, +2, or +3 armors and shields automatically add their magical enhancement bonus to base Armor Class.",
                    "Protective Accessories: Ring of Protection (+1 AC, +1 Saves), Cloak of Protection (+1 AC, +1 Saves), Staff of Power (+2 AC), and Defender (+3 AC) dynamically apply to the character sheet upon equip and attunement.",
                    "Bracers of Defense: Accurately checks 5e conditions (+2 AC only applies while wearing no armor and wielding no shield).",
                    "Dual-Slot Stacking: Correctly calculates simultaneous shield + armor + accessory magical bonuses without conflicts."
                ]
            },
            {
                id: "1.17.0-2",
                title: "⚡ 5e Attunement Rules & Combat Engine Integration",
                description: "Enforced strict Rules-as-Written 5e attunement limits and wired magic bonuses into combat attacks and saves.",
                category: "combat",
                details: [
                    "Attunement Enforcement: Items with requires_attunement only grant their AC, attack, damage, and saving throw bonuses when attuned (max 3 items at once).",
                    "Saving Throw Integration: Participant saving throws against spells, monster abilities, and hazards now include equipped magic item saving throw bonuses (e.g. Ring of Protection, Cloak of Protection, Stone of Good Luck).",
                    "Combat Attacks: Magic weapons (+1/+2/+3) correctly pass down to combat attack rolls, damage calculations, and reaction triggers.",
                    "Database Repair Migration: Created migration 0007 repairing 252 items where magic armors and shields had bonuses erroneously assigned to hit/damage instead of AC."
                ]
            },
            {
                id: "1.17.0-3",
                title: "💪 Ability Score Overrides & Item Stat Caps",
                description: "Equipping stat-setting magic items overrides character ability scores and recomputes all dependent modifiers without mutating base rolled stats.",
                category: "feature",
                details: [
                    "Amulet of Health: Sets effective Constitution to 19 (+4 modifier), updating HP calculations and Barbarian Unarmored Defense.",
                    "Gauntlets of Ogre Power: Sets effective Strength to 19 (+4 modifier), dynamically scaling melee weapon attack and damage rolls.",
                    "Headband of Intellect: Sets effective Intelligence to 19 (+4 modifier), scaling spell save DCs and spell attack rolls for Wizards and Artificers.",
                    "Belts of Giant Strength: Scaled support for Hill Giant (21), Stone/Frost Giant (23), Fire Giant (25), Cloud Giant (27), and Storm Giant (29) Strength overrides.",
                    "Belt of Dwarvenkind: Grants +2 Constitution bonus up to a maximum of 20."
                ]
            },
            {
                id: "1.17.0-4",
                title: "🎨 Frontend Inventory Badges & Paperdoll Tooltips",
                description: "Added vibrant badges and enhanced modals displaying live mechanical bonuses for every item.",
                category: "ui",
                details: [
                    "Inventory Badges: Item cards show gold and amber badges for +X AC, +X Atk/Dmg, +X Saves, and ⚡ Stat Overrides (e.g., ⚡ CON 19).",
                    "Attunement Controls: Real-time 'Attune' and '⚡ Unattune' buttons appear on all eligible magic items with live attunement slot tracking.",
                    "Item Detail Modal: Added a dedicated 'Combat & Magical Properties' section displaying all active numerical benefits.",
                    "Equipment Paperdoll: Paperdoll slot tooltips show magic AC, attack bonuses, and attunement status."
                ]
            }
        ]
    },
    {
        version: "v1.16.0",
        date: "October 21, 2026",
        title: "5e Dying & Stabilization Mechanics, Summoning & Minion Engine, Bestiary Payload Optimization & Frontend Polish",
        summary: "Implemented full SRD 5.2 5e Rules-as-Written dying rules (death saves, massive damage instant death, Healer's Kit auto-stabilize, and Grave Domain Circle of Mortality). Introduced a persistent summoning engine (Spiritual Weapon, Flaming Sphere, Animate Dead, Find Familiar, Conjure Spells) with tactical grid token rendering and ActionDock commands. Supercharged the Bestiary Compendium with a lightweight summary serializer and client-side LRU cache, and replaced hard reloads and native alert popups with seamless reactive state updates and sonner toasts.",
        items: [
            {
                id: "1.16.0-1",
                title: "💀 5e Dying Mechanics, Death Saves, Instant Death & Stabilization",
                description: "Implemented full SRD 5.1 & 5.2 dying, stabilization, and survival rules across the combat rules engine, API endpoints, and ActionDock UI.",
                category: "combat",
                details: [
                    "0 HP & Death Saves: Combatants at 0 HP enter the unconscious and prone state, break concentration, drop Rage, and retain their initiative turn to roll death saves.",
                    "Roll Outcomes: Natural 20 instantly restores 1 HP and wakes the creature; Natural 1 inflicts 2 death save failures; rolls >= 10 (with Paladin Aura bonuses) add 1 success (3 stabilize), while < 10 adds 1 failure (3 kill).",
                    "Damage at 0 HP & Instant Death: Damage while at 0 HP breaks stabilization and inflicts 1 failure (2 failures on critical hits). Massive damage exceeding max HP immediately triggers instant death.",
                    "Stabilize Action: DC 10 Wisdom (Medicine) first aid action with reach validation. Using a Healer's Kit auto-stabilizes the target and expends 1 kit charge.",
                    "Grave Domain Circle of Mortality: Spare the Dying can be cast as a Bonus Action with a 30 ft range, and healing spells cast on creatures at 0 HP automatically maximize all healing dice.",
                    "ActionDock 0 HP Tracker: Visual 3-dot success and failure tracker, 1-click 'Roll Death Save' button, and 1-click 'Stabilize Ally' quick-actions."
                ]
            },
            {
                id: "1.16.0-2",
                title: "⚔️ Persistent Summoning & Minion Engine (Spiritual Weapon, Flaming Sphere, Familiars)",
                description: "Built an integrated 5e summoning engine supporting persistent spell objects and commanded minion creatures with tactical grid tokens.",
                category: "spell",
                details: [
                    "Spiritual Weapon: Non-concentration 1-minute spell object. Executes a free melee spell attack on cast (1d8 + mod force damage, upcasting +1d8 per 2 slot levels) and bonus action strike/move commands.",
                    "Flaming Sphere: Concentration spell object with 30 ft movement and bonus action Ram commands forcing a Dexterity saving throw vs Spell DC for 2d6 fire damage.",
                    "Animate Dead & Find Familiar: Persistent undead minions (Skeletons/Zombies) and familiars (Owl, Cat, Bat, Raven) capable of executing Flyby Help actions (granting advantage on attacks) and touch spell delivery.",
                    "Turn Order Skipping & Concentration Tracking: Spell objects act via caster bonus actions and are skipped in initiative turn order. Losing concentration automatically dismisses all linked summons.",
                    "Tactical Tokens & ActionDock Panel: Custom glowing translucent auras and token badges (⚔️, ☄️, 💀, 🦉, 🌪️) on the 2.5D battle map, plus 1-click strike, ram, help, and dismiss command buttons."
                ]
            },
            {
                id: "1.16.0-3",
                title: "⚡ Bestiary Payload Optimization & In-Memory LRU Cache",
                description: "Restructured the Bestiary compendium architecture with lightweight summary serializers and an instant client-side cache.",
                category: "feature",
                details: [
                    "75%+ Payload Reduction: Introduced EnemySummarySerializer for list and filter queries, eliminating 13 deep relational joins on catalog browsing.",
                    "Targeted Relation Prefetching: Backend queries only touch core vital stats and counts, dramatically accelerating search and pagination speeds.",
                    "Instant Client LRU Cache: First-time inspection fetches complete actions and traits on demand; subsequent inspections open instantaneously with 0 ms latency.",
                    "Graceful Modal Loading: Displays core vitals and ability scores immediately with a dark-fantasy parchment loading shimmer while full actions populate."
                ]
            },
            {
                id: "1.16.0-4",
                title: "🎨 Character Sheet Reactivity, Sonner Toasts & Themed 404 Experience",
                description: "Polished user interaction flows, replaced jarring browser reloads with reactive data refreshes, and standardized UI notifications.",
                category: "ui",
                details: [
                    "No More Full Page Reloads: Editing ability scores and leveling up characters updates state asynchronously via loadCharacter without full browser refreshes.",
                    "Modern Toast Notifications: Replaced disruptive native alert() popups with sonner toasts across inventory equipping, attunement, item deletion, and resting.",
                    "Deduplicated Navigation: Removed redundant 'Back to Characters' action buttons in favor of top-left breadcrumb navigation.",
                    "Dark-Fantasy 404 Fallback: Enhanced broken or missing character URLs with an ornate parchment card and direct roster return button."
                ]
            }
        ]
    },
    {
        version: "v1.15.0",
        date: "October 8, 2026",
        title: "Tactical Combat Spell Filter, Gauntlet Utility Pruning & 5e Combat Buff Verification",
        tag: "Major",
        summary: "Introduced an intelligent 5e spell classification engine to filter out out-of-combat exploration and downtime spells from the combat ActionDock Grimoire, with strict automated pruning in Gauntlet Mode. Fully verified and expanded backend test coverage for core utility/buff spells including Shield (+5 AC reaction), Bless (+1d4 attacks and saving throws), and Mage Armor (13 + Dex AC).",
        items: [
            {
                id: "1.15.0-1",
                title: "🛡️ Combat Grimoire & Gauntlet Utility Spell Filtering",
                description: "Cleaned up the combat spell interface by filtering out non-combat utility spells (e.g., Identify, Comprehend Languages, Alarm, Purify Food and Drink) and focusing on combat-ready offensive, defensive, and tactical spells.",
                category: "combat",
                details: [
                    "Intelligent Spell Classification: Distinguishes instant combat actions, reactions, bonus actions, and tactical buffs from downtime or exploration spells requiring 1+ minutes/hours casting times.",
                    "ActionDock Filter Pill: Toggle seamlessly between '⚔️ Combat Spells' and '📜 All Spells' with real-time spell count indicators.",
                    "Gauntlet Mode Strict Pruning: In Gauntlet runs, non-combat spells are automatically locked to combat-only mode with a dedicated gold badge to maximize tactical speed.",
                    "Tactical Dimming & Badging: Out-of-combat spells when viewed are clearly badged with casting times (⏳ 1 min, ⏳ 10 min) and dimmed."
                ]
            },
            {
                id: "1.15.0-2",
                title: "✨ 5e Tactical Buff & Haste Extra Action Engine (Shield, Bless, Mage Armor, Haste)",
                description: "Verified and expanded automated test coverage for combat buff spells and integrated 5e Rules-as-Written extra action economy for Haste.",
                category: "combat",
                details: [
                    "Haste Extra Action (5e RAW): Hasted combatants gain +1 additional action/attack each turn (allowing an extra weapon strike, Dash, Disengage, or Hide) with dynamic amber '⚡ Haste Action' pill in ActionDock.",
                    "Shield Reaction: Verified +5 AC bonus immediately applies to participant effective AC and protects against incoming attacks.",
                    "Bless Bonus: Verified +1d4 bonus dynamically adds to attack rolls (recorded in advantage reasons) and saving throw rolls.",
                    "Mage Armor: Verified base AC recalculates to 13 + Dexterity modifier for unarmored spellcasters upon casting.",
                    "Tactical Preview Banners: Enhanced SpellCastModal with tactical green buff badges and detailed mechanical rules preview for all major 5e combat buffs."
                ]
            },
            {
                id: "1.15.0-3",
                title: "📜 Character Sheet Spell Slot Dashboard & Rest Recovery",
                description: "Refined character sheet spells tab with slot dials, level-by-level tracking, and fixed Short/Long Rest slot recovery mechanics.",
                category: "spell",
                details: [
                    "Fixed Rest Recovery: Ensured Long Rest and Short Rest handlers correctly restore spell slots and pact magic slots.",
                    "TypeScript Type Safety: Fixed build errors around stats modifiers and ritual spell properties, guaranteeing clean production builds."
                ]
            }
        ]
    },
    {
        version: "v1.14.0",
        date: "October 6, 2026",
        title: "Dynamic Spell & Multiattack Rotation, Simulated Cooldowns & 360° Smooth Battle Camera",
        tag: "Major",
        summary: "Broadened combat monster AI to intelligently cycle across distinct spells, special actions, and multiattack routines instead of spamming highest-damage actions. Added simulated cooldowns (2 rounds) for high-impact spells and non-recharge saving-throw abilities. Enhanced tactical battle grid with 360-degree middle-mouse camera dragging, eliminated component re-render loops, and resolved UI jitter during prop inspection.",
        items: [
            {
                id: "1.14.0-1",
                title: "🔮 Dynamic Spell & Special Action Rotation with Simulated Cooldowns",
                description: "Re-engineered tactical AI attack selection so monster spellcasters and creatures with special abilities cycle dynamically through their repertoire rather than repeating their single highest-damaging ability every round.",
                category: "combat",
                details: [
                    "Simulated Cooldowns: Heavy non-recharge saving throw abilities (e.g. Mind Blast, Petrifying Gaze) and leveled spells enter a 2-round simulated cooldown, preventing repetitive back-to-back spamming and forcing monsters to transition to cantrips or secondary attacks.",
                    "Statblock Spell Recognition: Integrated canonical 5e offensive spells directly from monster Spellcasting descriptions and EnemySpell records (Fire Bolt, Ray of Frost, Shocking Grasp, Fireball, Cone of Cold, Magic Missile, etc.).",
                    "Special Action Diversity: When monsters possess multiple available special actions, the AI rotates between them dynamically rather than deterministically selecting the first database entry.",
                    "Turn-to-Turn Repertoire Cycling: Enemies track recent attacks and de-prioritize the previous round's attack when selecting from viable candidate actions."
                ]
            },
            {
                id: "1.14.0-2",
                title: "⚔️ Accurate Monster Multiattack Routine Sequencing",
                description: "Resolved multiattack execution bug where creatures with multiattack routines (e.g. Bears: Bite + Claws) previously performed double Bites.",
                category: "combat",
                details: [
                    "Intelligent Stem & Plural Matching: Added fuzzy plural/singular normalization (Claw ↔ Claws), irregular stem handling (hoof/hooves, tooth/teeth), and form qualifiers.",
                    "Dynamic Description Derivation: Empty or unparsed multiattack sequences dynamically parse routine descriptions against actual EnemyAction records on the fly.",
                    "Distinct Multi-Strike Rotation: Strikes cycle across the creature's distinct attack pool (attack_idx % pool_length) rather than repeating the highest-bonus strike."
                ]
            },
            {
                id: "1.14.0-3",
                title: "🎥 360° Smooth Camera Rotation & Battle Grid UI Stability",
                description: "Upgraded battle grid viewport navigation with continuous 360-degree rotation and fixed layout jitter.",
                category: "ui",
                details: [
                    "Smooth Middle-Mouse Camera Drag: Users can drag freely with the middle mouse button to rotate the 2D/2.5D battle grid smoothly across a full 360-degree arc.",
                    "Fixed Re-render State Loops: Eliminated maximum update depth console warnings and null pointer errors during grid dragging and tile hover callbacks.",
                    "Top Bar Layout Pinning: Stabilized top bar height to prevent jarring UI jitter when hovering over terrain props with multi-line descriptive text."
                ]
            }
        ]
    },
    {
        version: "v1.13.1",
        date: "September 30, 2026",
        title: "Autonomous Enemy Turn Automation & Real-Time Position Cache Sync",
        tag: "Patch",
        summary: "Resolved first-round AI initiative control locks so enemies rolling higher initiative immediately take their turns autonomously across all combat modes. Fixed Django prefetch cache desynchronization where stale participant coordinates caused enemies to unexpectedly snap or glide across the grid during player turns.",
        items: [
            {
                id: "1.13.1-1",
                title: "⚡ First-Round Autonomous AI Initiative Execution",
                description: "Ensured monster participants who win initiative automatically start and execute their turns on Round 1 without requiring manual player input or exposing monster controls.",
                category: "combat",
                details: [
                    "Round 1 Turn Trigger: Fixed session initialization to automatically invoke step-by-step AI turn sequencing whenever the opening participant in Round 1 is an enemy.",
                    "Universal AI Dock Lock: ActionDock now consistently displays the Autonomous AI indicator card and disables player weapon/spell/movement docks during all enemy turns.",
                    "Grid Tile Click Guard: Disallowed grid movement clicks when the active combatant is not a player character."
                ]
            },
            {
                id: "1.13.1-2",
                title: "🔄 Real-Time Position Cache Invalidation & Mid-Turn Movement Desync Fix",
                description: "Eliminated mid-turn token desync where monsters appeared to slide or snap to the player during the player's own turn.",
                category: "fix",
                details: [
                    "Prefetch Cache Invalidation: Cleared Django's _prefetched_objects_cache and re-queried fresh session instances after AI turns, turn advances, and grid initializations so serialized participant coordinates reflect their true database state.",
                    "Multi-Move Coordinate Sync: Updated frontend AI turn processing to handle cumulative movement and maintain synced position references throughout attack lingering phases."
                ]
            }
        ]
    },
    {
        version: "v1.13.0",
        date: "September 30, 2026",
        title: "Animated Battle Grid Token Overlays & Movement-First Tactical Monster AI",
        tag: "Patch",
        summary: "Upgraded the 2D tactical battle grid with a dedicated animated token overlay layer featuring fluid 450ms CSS coordinate transitions, completely eliminating token teleportation. Re-architected Monster AI turn sequencing into a strict movement-first pipeline: melee monsters dynamically evaluate reachability, charge into melee reach (5 ft) before rolling attacks, and avoid swinging from out of range. Ranged monsters and spell casters intelligently maintain 15–60 ft distance and tactically reposition backwards when trapped in melee to eliminate 5E ranged attack disadvantage.",
        items: [
            {
                id: "1.13.0-1",
                title: "🎬 Animated Battle Grid Token Overlay & Smooth Movement Interpolation",
                description: "Extracted combatant tokens from rigid grid cells into a dedicated CSS-interpolated overlay layer with sub-pixel percentage coordinates.",
                category: "ui",
                details: [
                    "Fluid Coordinate Transitions: Participant tokens glide smoothly across the battle grid using a custom cubic-bezier timing curve (0.45s) instead of teleporting between grid tiles.",
                    "Decoupled Grid Cells: Replaced in-cell token mounts with invisible structural placeholders, preserving exact tile grid proportions while rendering live tokens on a dedicated top layer (z-15/z-25).",
                    "Optimistic & Dynamic Syncing: Player movement clicks and AI turns alike trigger instant CSS slide animations that seamlessly sync with server position coordinates without flicker."
                ]
            },
            {
                id: "1.13.0-2",
                title: "🐾 Movement-First Enemy AI Turn Sequencing",
                description: "Decoupled enemy turn execution into distinct animated phases: tactical advance first, attack resolution second.",
                category: "combat",
                details: [
                    "Phased Turn Lifecycle: When an enemy moves, an intermediate state update animates token movement with a 500ms slide delay before attack banners or floating damage numbers trigger.",
                    "Battlefield Readability: Attack results, rolls, and HP bar damage flashes linger for 1.2 seconds, giving players clear visual feedback on which enemy attacked and who took damage.",
                    "Multiattack Relocation: If a primary target falls during a multiattack routine, the monster advances using remaining movement to engage the next available target."
                ]
            },
            {
                id: "1.13.0-3",
                title: "🧠 Grid-Aware Tactical Target Selection & Monster Archetypes",
                description: "Monster AI now factors in 5E movement budgets, Chebyshev grid distance, and weapon reach when choosing targets.",
                category: "combat",
                details: [
                    "Reachability Scoring: Melee monsters heavily prioritize targets they can reach and strike this turn (+60 priority for adjacent targets), preventing them from ignoring nearby foes to chase unreachable targets across the arena.",
                    "Accurate Archetype Profiling: High-strength brutes with secondary thrown weapons (e.g. Orc with Greataxe + Javelin) now correctly identify as melee brutes and charge into melee rather than standing at range.",
                    "Tactical Ranged Repositioning: Archers and snipers maintain optimal firing distance (15–60 ft); if cornered in melee (<= 5 ft), they tactically back up to break the 5E ranged attack disadvantage penalty before firing.",
                    "Out-of-Range Attack Safeguards: Monsters will not roll phantom melee attacks from 20 ft away; if unable to close distance, they advance into tactical position and hold defensively."
                ]
            }
        ]
    },
    {
        version: "v1.12.0",
        date: "September 26, 2026",
        title: "5E Active Buff System, Battle Grid Tactical Auras & Eldritch Targeting Correction",
        tag: "Major",
        summary: "Implemented full SRD 5.2 5E mechanical enforcement and tactical visual indicators for positive buff spells. Buffs like Protection from Evil and Good, Shield of Faith, Bless, Mage Armor, Haste, and Heroism now actively modify Armor Class, attack rolls, and saving throws, while granting creature-type protections (Disadvantage on attacks from undead/fiends and charm/fear immunity). Buffed combatants now radiate a shimmering emerald tactical aura ring and star badge on the battle grid.",
        items: [
            {
                id: "1.12.0-1",
                title: "🛡️ 5E Active Buff Mechanics & Dynamic Stat Calculations",
                description: "Positive spells cast on allies or self now impart authentic 5E rule mechanics directly to combat statistics.",
                category: "combat",
                details: [
                    "Protection from Evil & Good: Undead, fiends, aberrations, celestials, elementals, and fey suffer Disadvantage on attack rolls against the buffed target. Target is also immune to charmed and frightened conditions.",
                    "Shield of Faith: Bestows a direct +2 bonus to Armor Class (AC), dynamically factored into calculate_effective_ac().",
                    "Bless: Adds +1d4 to all attack rolls and saving throws made by the blessed target.",
                    "Mage Armor: Recomputes base unarmored AC to 13 + Dexterity modifier.",
                    "Shield: Grants +5 bonus to AC until the start of next turn and provides complete immunity to Magic Missile.",
                    "Blur: Attack rolls against the blurred caster suffer Disadvantage.",
                    "Mirror Image: Generates 3 illusory duplicates to misdirect incoming attacks.",
                    "False Life & Armor of Agathys: Bestows temporary hit points with cold retaliation damage.",
                    "Self-Cast Auto-Targeting: Opening the spell modal for self-buffs automatically selects Allies & Self and targets the caster without needing manual selection."
                ]
            },
            {
                id: "1.12.0-2",
                title: "✨ Battle Grid Tactical Auras & Shimmering Badges",
                description: "Visual cues now clearly communicate which combatants have protective wards and divine enhancements.",
                category: "ui",
                details: [
                    "Tactical Emerald Aura: Buffed allies radiate an emerald glowing ring on the battle grid for instant battlefield awareness.",
                    "Shimmering Star Badge: Active buffs render a floating ✨ icon on the token with a tooltip detailing all active enhancements.",
                    "Clash Card & HUD Integration: Buffs are categorized with dedicated golden/cyan styling and 5E rules tooltips instead of debuff styling."
                ]
            },
            {
                id: "1.12.0-3",
                title: "🧠 Comprehensive Concentration Lifecycle Management",
                description: "Concentration-dependent buffs are strictly tracked to their caster.",
                category: "combat",
                details: [
                    "Automated Cleanup: When a caster takes damage and fails their DC concentration check, falls unconscious (0 HP), casts another concentration spell, or voluntarily drops concentration, all linked buffs on allies immediately expire.",
                    "Multi-Target Tracking: Handles concentration buffs cast across individual or grouped targets without manual removal."
                ]
            },
            {
                id: "1.12.0-4",
                title: "🎯 Eldritch Blast Single-Target Targeting Fix",
                description: "Corrected Eldritch Blast spatial profile from an erroneous 20-ft blast sphere to authentic single-target ray aiming.",
                category: "fix",
                details: [
                    "Removed erroneous AoE sphere configuration from Eldritch Blast in the action dock and targeting engine.",
                    "Restored single-target ranged spell attack flow with standard range check and cover calculations."
                ]
            }
        ]
    },
    {
        version: "v1.11.0",
        date: "September 26, 2026",
        title: "Universal 5E AoE Spell Grid Targeting & Persistent Environmental Effects",
        tag: "Major",
        summary: "Implemented centralized 5E Area of Effect (AoE) grid targeting across all 69 database spells spanning cantrips through 9th level. Enhanced the tactical battle grid with authentic 5E cone polygons, thematic radiant/necrotic/toxic/web/psychic/force shaders, and persistent battlefield environmental obstacles for Web, Darkness, Spike Growth, Sleet Storm, Entangle, Cloudkill, Stinking Cloud, Grease, and Fog Cloud.",
        items: [
            {
                id: "1.11.0-1",
                title: "🎯 Universal 5E AoE Grid Targeting (All 69 Spells)",
                description: "Extended spatial grid targeting to every Area of Effect spell in the database, with full support for spheres, cones, lines, cubes, and cylinders.",
                category: "spell",
                details: [
                    "Complete 5E Registry: Cataloged all 69 AoE spells across cantrips through 9th level with authentic dimensions, ranges, save types, and damage expressions.",
                    "Quick Aim Badges: Spell cards in the Action Dock feature dynamic shape & size badges (e.g. CONE 15FT, CUBE 20FT, LINE 100FT, CYLINDER 40FT) with 1-click grid aiming.",
                    "Spell Cast Modal Integration: Aim on Grid button dynamically configures shapes and sizes instead of defaulting to generic spheres.",
                    "Dynamic Fallback Engine: Intelligently parses description and range text to automatically support custom or homebrew AoE spells."
                ]
            },
            {
                id: "1.11.0-2",
                title: "✨ Dynamic Thematic AoE Shaders & Cone Polygons",
                description: "Customized visual aura shaders and SVG overlays tailored to each spell's damage type and school of magic.",
                category: "combat",
                details: [
                    "Radiant / Holy: Golden solar glow (#fbbf24) for Moonbeam, Flame Strike, Sunbeam, Sunburst, Daylight, and Holy Aura.",
                    "Necrotic / Void: Dark purple shadow aura (#a855f7) for Darkness, Circle of Death, and Arms of Hadar.",
                    "Toxic Acid & Poison: Toxic emerald green (#10b981) for Cloudkill, Acid Splash, and Stinking Cloud.",
                    "Nature & Briars: Amber-lime foliage (#84cc16) for Web, Entangle, Spike Growth, and Wall of Thorns.",
                    "Psychic & Force: Magenta mind surges (#ec4899) and indigo force barriers (#6366f1) for Hypnotic Pattern, Fear, Confusion, and Wall of Force.",
                    "Authentic Cone Polygon: Upgraded cone targeting from a simple centerline to a true 5E 53-degree cone polygon overlay with pulse shader."
                ]
            },
            {
                id: "1.11.0-3",
                title: "🌪️ Persistent Battlefield Environmental Effects",
                description: "Spells with lingering effects now create persistent tactical obstacles directly on the battle grid.",
                category: "combat",
                details: [
                    "Ground Effect Generation: Casting Web, Darkness, Spike Growth, Sleet Storm, Entangle, Cloudkill, Stinking Cloud, Grease, or Fog Cloud spawns persistent session environmental effects.",
                    "Tactical Tile Markers: Rendered distinct tile icons for Web (🕸️), Darkness (🌑), Spikes (🌵), Toxic Gas (☠️), Grease (🧈), and Fog (🌫️).",
                    "Difficult Terrain Integration: Ground hazards automatically cost 10 ft per 5-ft cell, seamlessly factored into the Dijkstra pathfinding calculator."
                ]
            },
            {
                id: "1.11.0-4",
                title: "🎲 Backend Multi-Target Resolution & Half-Damage Saves",
                description: "Rigorous 5E rules resolution for spatial spell strikes across multiple combatants.",
                category: "combat",
                details: [
                    "Single Damage Roll: Damage formula is rolled once per 5E rules and applied across all targets caught in the blast area.",
                    "Save & Half-Damage: Automatic ability modifier and proficiency calculations, granting half damage on successful saves (or 0 when halfOnSave is false).",
                    "Damage Resistances & Immunities: Targets with damage vulnerabilities, resistances, or immunities receive adjusted damage and combat log tags."
                ]
            }
        ]
    },
    {
        version: "v1.10.0",
        date: "September 25, 2026",
        title: "Tactical Combat Overhaul, Gauntlet Run Persistence & Class Weapon Arsenals",
        tag: "Major",
        summary: "Activated the Combat Arena as a core homepage pillar and added universal header navigation. Enabled seamless resumption and lifecycle tracking for active Gauntlet runs alongside War Archives. Upgraded character creation with class proficiency-filtered starting weapon arsenals and polished the combat interface with draggable clash cards and streamlined HUD capsules.",
        items: [
            {
                id: "1.10.0-1",
                title: "🏛️ Combat Arena Discovery & Universal Header Navigation",
                description: "Unlocked the Combat Arena as a primary pillar on the home portal and introduced persistent top-level navigation.",
                category: "ui",
                details: [
                    "Activated the middle homepage pillar as 'Combat Arena' with crossed-swords heraldry, providing direct access to tactical skirmishes.",
                    "Added global header links for Characters, Combat Arena, and The Gauntlet with active-page indicators across desktop and mobile.",
                    "Mobile menu integration: Access any major game mode directly from the mobile navigation drawer."
                ]
            },
            {
                id: "1.10.0-2",
                title: "🔄 Gauntlet Run Persistence & Trial Resumption",
                description: "Never lose progress in an ongoing Gauntlet run when navigating away or exiting the arena.",
                category: "feature",
                details: [
                    "Hero Banner: An 'Ongoing Trial in Progress' card in the Gauntlet lobby displays wave progress, current score, rounds endured, and snapshot hero vitality.",
                    "1-Click Wave Resumption: Return straight into the active battle or respite intermission with full Gauntlet telemetry and HUD sync.",
                    "Trial Abandonment: Cleanly conclude in-progress trials with a safety confirmation dialog.",
                    "Run History Tab: Dedicated archives tracking past victories, wave defeats, final scores, and snapshot party rosters."
                ]
            },
            {
                id: "1.10.0-3",
                title: "📜 Combat Arena Tabs & War Archives",
                description: "Segmented the Combat Arena list into focused tabs for active skirmishes and historical battle records.",
                category: "combat",
                details: [
                    "Three-tab layout: Switch smoothly between Active Skirmishes, War Archives, and All Encounters.",
                    "Gauntlet Wave Badges: Skirmishes tied to Gauntlet runs feature distinct gold wave badges and trial details.",
                    "After-Action Reports: Concluded battles include round-by-round combat logs, participant filtering, and damage roll telemetry.",
                    "Empty states tailored to each tab with quick action buttons."
                ]
            },
            {
                id: "1.10.0-4",
                title: "⚔️ 5E Starting Weapon Arsenal Selector",
                description: "Replaced rigid starting gear defaults with an interactive weapon arsenal picker during character creation.",
                category: "character",
                details: [
                    "Class Proficiency Filtering: Dynamically lists all Simple and Martial weapons permitted by the character's class.",
                    "Weapon Stat Cards: View damage dice, damage type, properties (Finesse, Versatile, Heavy, Light, Reach), and weights.",
                    "Dual-Weapon & Shield Loadouts: Configure primary weapon, secondary weapon, or defensive shield pairings.",
                    "Backend Inventory Integration: Auto-equips chosen weapons and adds them directly to the character's active inventory."
                ]
            },
            {
                id: "1.10.0-5",
                title: "🎯 Combat Arena Modernization & Draggable Clash Card",
                description: "Streamlined the tactical battle interface for clearer battlefield communication and minimized clutter.",
                category: "ui",
                details: [
                    "Draggable Clash Card: Move and reposition the combatant duel card anywhere on the battlefield with smooth pointer tracking and an instant reset button.",
                    "Centered Gauntlet HUD Capsule: Centered area name, active enemy count, and score badge directly in the primary battle header.",
                    "Categorized Action Dock: Organized attack, spell, maneuver, and movement capabilities into intuitive expandable trays."
                ]
            }
        ]
    },
    {
        version: "v1.9.0",
        date: "September 23, 2026",
        title: "The Gauntlet Arena, 5E Turn Skipping & Cloud Realm Launch",
        tag: "Major",
        summary: "Introduced Pillar 1: The Gauntlet procedural wave survival arena with snapshot heroes and inter-wave respite boons. Resolved combat initiative to automatically skip fallen/unconscious combatants while preserving 5E healing revival mechanics. Launched the entire realm live to the internet on Neon PostgreSQL, Vercel, and Render.",
        items: [
            {
                id: "1.9.0-1",
                title: "🏆 Pillar 1: The Gauntlet Procedural Wave Survival",
                description: "Venture into high-intensity arcade wave combat. Battle through 10 escalating procedural waves of monsters dynamically scaled to your party's average level.",
                category: "feature",
                details: [
                    "Snapshot Hero System: Characters enter the arena as isolated copies—damage taken, deaths, and expended spell slots never alter or harm your main character roster.",
                    "5 Thematic Arenas: Colosseum of Blades, Crypt of the Undead, Infernal Pit, Savage Wilds, and Sunken Dungeon.",
                    "Wave 10 Apex Boss Climax: Defeat the final boss encounter to claim victory, or push onward into infinite Endless Overtime for top leaderboard glory.",
                    "Global Hall of Fame: Track Waves Cleared, Enemies Vanquished, Total Damage Dealt, and Turns Survived."
                ]
            },
            {
                id: "1.9.0-2",
                title: "🩹 Inter-Wave Tactical Respite System",
                description: "Between cleared waves, commanders choose one of four tactical recovery boons to preserve party resources.",
                category: "combat",
                details: [
                    "Take a Breather: Spend available Hit Dice to heal wounded adventurers between battles.",
                    "Arcane Surge: Restore an expended spell slot to keep your casters firing.",
                    "Supply Drop: Acquire emergency Potions of Healing and tactical combat scrolls.",
                    "Battle Boons: Secure temporary combat blessings (+2 Armor Class or Advantage on opening strikes)."
                ]
            },
            {
                id: "1.9.0-3",
                title: "⚔️ 5E Turn-Skipping for Fallen Combatants & Revival Mechanics",
                description: "Combatants reduced to 0 HP are now smoothly skipped in the initiative order sequence, eliminating phantom turns and AI stalls.",
                category: "combat",
                details: [
                    "Synchronized initiative progression: Both backend next_turn() and frontend client loops immediately bypass unconscious or defeated participants.",
                    "5E Revival Integrity: Downed heroes retain their place in the initiative rotation; healing spells (Cure Wounds, Healing Word) or potions restore their positive HP and seamlessly re-activate their turns.",
                    "Graceful turn transitions: Return turn focus cleanly to living combatants without skipping active heroes."
                ]
            },
            {
                id: "1.9.0-4",
                title: "🌐 Live Production Cloud Architecture",
                description: "Successfully deployed the entire application to the global web on a modern, decoupled serverless cloud stack.",
                category: "feature",
                details: [
                    "Vercel Edge Network: Next.js 16 frontend delivered with sub-second global CDN caching and automatic HTTPS.",
                    "Render Cloud Web Service: Django 5 REST backend powered by Gunicorn WSGI and WhiteNoise static asset compression.",
                    "Neon Serverless PostgreSQL: Production database with connection pooling and instant branching for zero-risk schema migrations.",
                    "Zero-Downtime Rolling Deploys: Automated continuous deployment triggered directly from GitHub main and master branches."
                ]
            },
            {
                id: "1.9.0-5",
                title: "🚧 Campaign Realm Preparation & Feature Flagging",
                description: "Prepared the home portal for upcoming Pillar 2 story adventures with intelligent feature flagging and visual feedback.",
                category: "ui",
                details: [
                    "NEXT_PUBLIC_ENABLE_CAMPAIGN feature flag cleanly gates development access.",
                    "Atmospheric 'Under Construction' card styling with glowing amber badge and lore tooltip informing adventurers of the upcoming realm expansion."
                ]
            }
        ]
    },
    {
        version: "v1.8.0",
        date: "September 16, 2026",
        title: "Tabletop Visual Overhaul & Class Heraldry",
        tag: "Major",
        summary: "Transformed the realm into an authentic dark-and-gold tabletop aesthetic featuring 12 core class heraldic crests, layered fantasy card framing, responsive 2-column character rosters, and the Adventurer's Charter parchment scroll.",
        items: [
            {
                id: "1.8.0-1",
                title: "🎨 Dark-Fantasy Aesthetics & Tabletop Typography",
                description: "Rebuilt the 5E Portal and character views with an immersive tabletop aesthetic featuring deep obsidian (#0c0d12), slate surfaces (#181a21), and radiant gold (#c5a059).",
                category: "ui",
                details: [
                    "Cinzel Decorative typography for main headers, pillars, and 5E branding.",
                    "Lora serif typography for lore, character classes, dialogues, and legalese.",
                    "Fira Sans typography for crisp tactical numbers, levels, hit points, and armor class.",
                    "Option A interactive tooltips: desktop hover slide/fade reveals and mobile touch toggles with diamond headers.",
                    "Custom FantasyCard frame with 4 diagonal antique gold corner ornaments."
                ]
            },
            {
                id: "1.8.0-2",
                title: "🛡️ 12 Core Class Heraldic Crests & Medallions",
                description: "Handcrafted vector heraldic insignias for all 12 core classes embedded into character cards and roll previews.",
                category: "character",
                details: [
                    "Paladin Crusader shield, Barbarian battleaxes, Wizard grimoire, Rogue daggers, Cleric radiant sunburst, and more.",
                    "Circular medallion framing with dark vignette gradient, gold borders, and hover aura.",
                    "Immediate visual recognition of your heroes' classes at a glance."
                ]
            },
            {
                id: "1.8.0-3",
                title: "📜 Interactive Characters Roster & Stat Badges",
                description: "Revamped character management with responsive 2-column layout, real-time HP indicators, and Quick Roll preview.",
                category: "character",
                details: [
                    "Real-time hit points displayed in vibrant emerald green (#22c55e), armor class (AC), and starting wealth.",
                    "Interactive 2-step Quick Random hero preview with barbarian unarmored defense calculation.",
                    "Instant navigation to full interactive character sheets."
                ]
            },
            {
                id: "1.8.0-4",
                title: "⚔️ High-Speed Combat Arena Summoning",
                description: "Overhauled the Combat Arena view with fantasy loading states and lightning-fast battle session summoning.",
                category: "combat",
                details: [
                    "Streamlined encounter data transfer for instant battle setup and turn management.",
                    "Replaced plain loading text with an animated golden fantasy spinner.",
                    "Prepares the arena for the upcoming tactical battlemap and encounter runner."
                ]
            },
            {
                id: "1.8.0-5",
                title: "📜 The Adventurer's Charter Parchment Scroll",
                description: "Added an unfurled ancient parchment scroll on the main dashboard detailing core gameplay mechanics, hero management, combat simulation, and the official 5E SRD ruleset.",
                category: "ui",
                details: [
                    "Curled wooden roller dowels with brass golden finials and weathered dark vellum texture.",
                    "Crimson wax seal stamp and illuminated drop-cap calligraphy.",
                    "Balanced 2-column Dual-Tome lower layout paired with the Chronicles."
                ]
            }
        ]
    },
    {
        version: "v1.7.0",
        date: "September 14, 2026",
        title: "Combat Encounter Participant Hard Limits",
        tag: "Major",
        summary: "Enforced balanced tabletop combat limits (16 total participants, 6 party members, 10 enemies) across backend API and frontend setup UI with live counters, capacity warnings, and smooth de-selection.",
        items: [
            {
                id: "1.7.0-1",
                title: "⚖️ Balanced Tabletop Participant Limits",
                description: "Enforced hard limits during encounter setup to guarantee clear tactical positioning, responsive turn orders, and balanced action economy.",
                category: "combat",
                details: [
                    "Maximum 16 total combatants per encounter across all factions.",
                    "Maximum 6 party members (player characters) in line with standard 5e party sizes.",
                    "Maximum 10 enemies per encounter for optimal bestiary balance and screen clarity.",
                    "Duplicate character protection: Prevents accidentally adding the same character multiple times."
                ]
            },
            {
                id: "1.7.0-2",
                title: "📊 Live Roster Badges & Intuitive Setup UX",
                description: "Upgraded the combat setup screen with real-time capacity badges, contextual warnings, and smart card states.",
                category: "ui",
                details: [
                    "Header displays live total combatant counter: 'Total: X/16'.",
                    "Party column displays 'Party: X/6' with amber warning pill when at capacity.",
                    "Enemies column displays 'Enemies: X/10' with bestiary search input auto-disabling when full.",
                    "Character cards smoothly disable when party or encounter is full, while already-selected heroes remain fully clickable for easy de-selection."
                ]
            },
            {
                id: "1.7.0-3",
                title: "🛡️ Backend Enforcement & Defensive Validation",
                description: "Hardened both participant addition and combat start API endpoints to prevent exceeding bounds even in concurrent scenarios.",
                category: "fix",
                details: [
                    "POST /api/combat/sessions/{id}/add_participant/ validates total (16), party (6), and enemy (10) bounds before database insertion.",
                    "POST /api/combat/sessions/{id}/start/ includes defensive safeguards validating participant counts before starting the encounter.",
                    "Added full automated unit test suite verifying limits and boundary conditions."
                ]
            }
        ]
    },
    {
        version: "v1.6.0",
        date: "September 14, 2026",
        title: "Random Character Preview Confirmation & Martial Starting Armor",
        tag: "Major",
        summary: "Introduced 2-step interactive preview & confirmation for random characters, full standard armor and shield support for martial classes, Barbarian Smart-Hybrid defense optimization, and realistic 5e starting gold.",
        items: [
            {
                id: "1.6.0-1",
                title: "🎲 Two-Step Random Character Preview & Confirmation",
                description: "Replaced instant character insertion with an interactive preview modal allowing players to review or re-roll attributes, HP, AC, wealth, and spells before committing.",
                category: "feature",
                details: [
                    "Clicking 'Quick Random' generates a live preview displaying rolled stats, HP, AC, wealth, and starting spells without saving to the database.",
                    "Players can freely 'Re-roll' as many times as desired or 'Confirm & Add to List' to persist the exact displayed hero.",
                    "Post-creation screen offers direct links to 'Open Character Sheet' or 'Roll Another'."
                ]
            },
            {
                id: "1.6.0-2",
                title: "🛡️ Martial Class Starting Armor & Shields",
                description: "Martial classes (Fighters, Paladins, Clerics, etc.) now roll with authentic 5e SRD starting armors and shields, accurately reflecting heavy, medium, and light armor mechanics.",
                category: "character",
                details: [
                    "Populated all 13 standard SRD armors and shields in the database (Chain Mail, Scale Mail, Leather Armor, Shield, etc.).",
                    "Paladins start with heavy Chain Mail (base AC 16); Fighters choose between Chain Mail (AC 16) or Leather Armor + archery kit.",
                    "Shields automatically equip to the off-hand, granting their authentic +2 AC bonus.",
                    "Accurate DEX caps applied based on armor type (max +2 on medium armor, no DEX bonus on heavy armor)."
                ]
            },
            {
                id: "1.6.0-3",
                title: "🪓 Barbarian Smart-Hybrid Defense System",
                description: "Barbarians now receive a starting equipment choice between Scale Mail and an Unarmored Warrior kit with intelligent auto-equip optimization.",
                category: "character",
                details: [
                    "Added starting equipment choice between Scale Mail (medium armor) or Unarmored Warrior (extra javelins).",
                    "Smart-Hybrid auto-equip: Scale Mail is only auto-equipped if armored AC beats or equals their natural Unarmored Defense (10 + DEX mod + CON mod).",
                    "If natural Unarmored Defense is superior, Scale Mail is safely stored in inventory without penalizing character AC."
                ]
            },
            {
                id: "1.6.0-4",
                title: "🪙 5e Background Starting Wealth & Stat Parity",
                description: "Rebalanced random starting gold to authentic 5e SRD background pouches, and guaranteed 100% preview-to-sheet stat parity.",
                category: "fix",
                details: [
                    "Starting gold now accurately reflects background pouches (10–25 GP + small purse change) alongside full class starting equipment, avoiding inflated 100–190+ GP purses.",
                    "Pre-applied racial ability score increases during preview generation to eliminate stat, HP, or AC discrepancies between preview and final sheet."
                ]
            }
        ]
    },
    {
        version: "v1.5.0",
        date: "September 13, 2026",
        title: "Random Character Generator & Combat Enhancements",
        tag: "Major",
        summary: "Introduced instant random level 1 character generation with 4d6-drop-lowest stats, along with combat turn attack fixes and empty session cleanup.",
        items: [
            {
                id: "1.5.0-1",
                title: "🎲 Random Level 1 Character Generator",
                description: "Generate a fully playable Level 1 character in seconds with authentic 4d6-drop-lowest ability scores intelligently mapped to each class's primary attributes.",
                category: "character",
                details: [
                    "Intelligent stat assignment matching class priorities (e.g. Barbarian STR/CON, Wizard INT/CON/DEX).",
                    "Random thematic fantasy names and surnames tailored to the character's race.",
                    "Automated starting equipment selection with weapon, armor, adventuring pack, and starting gold.",
                    "Starting cantrips and level-1 spells automatically selected and prepared for spellcasters (Wizard spellbook, Bard/Sorcerer/Warlock known spells, Cleric/Druid prepared spells)."
                ]
            },
            {
                id: "1.5.0-2",
                title: "🎲 Character Wizard Randomizer",
                description: "Added a 'Randomize Character' button directly in the Character Creation Wizard header to auto-populate all steps and jump straight to Review.",
                category: "feature",
                details: [
                    "Preview mode populates basic info, ability scores, equipment, and spells in one click.",
                    "Full freedom to review or customize any step before saving."
                ]
            },
            {
                id: "1.5.0-3",
                title: "⚔️ Extra Attack Round 1 Combat Fix",
                description: "Resolved an issue where characters with Extra Attack (e.g., Level 5+ Barbarians and Fighters) were only granted a single attack on the first round of combat.",
                category: "combat",
                details: [
                    "Attacks remaining counter now properly synchronizes from character sheet class level on encounter start."
                ]
            },
            {
                id: "1.5.0-4",
                title: "🧹 Empty Combat Session Cleanup",
                description: "Cancelling an encounter during combat creation setup no longer leaves empty orphan combat session records in your combat log.",
                category: "fix"
            },
            {
                id: "1.5.0-5",
                title: "🔄 Combat Setup Character De-selection",
                description: "Easily select and de-select characters during combat encounter setup with a single click, or remove unwanted participants with the delete button.",
                category: "combat",
                details: [
                    "Clicking an already added character immediately de-selects and removes them from the encounter.",
                    "Added remove ('✕') buttons directly next to participants in the party and enemy lists."
                ]
            }
        ]
    },
    {
        version: "v1.4.0",
        date: "September 11, 2026",
        title: "Participant Combat Log Filters & Responsive UI",
        tag: "Major",
        summary: "Revamped the combat log with per-participant filtering, individual action history, round indicators, and responsive combat windows.",
        items: [
            {
                id: "1.4.0-1",
                title: "🔍 Participant Combat Log Filter",
                description: "Click any participant in the combat session to view their personal battle log, isolating what they did and what was done to them.",
                category: "combat",
                details: [
                    "Combined view or isolated tabs for 'Actions Taken' vs 'Damage/Actions Received'.",
                    "Retained round badges for precise tactical review."
                ]
            },
            {
                id: "1.4.0-2",
                title: "📐 Responsive Combat Window",
                description: "Replaced fixed-size combat modal with responsive viewport scaling to ensure logs and participant cards remain readable on all screens.",
                category: "ui"
            },
            {
                id: "1.4.0-3",
                title: "🏷️ Renamed to 'Combat Simulation'",
                description: "Updated app navigation and headers from 'Combat Tracker' to 'Combat Simulation' to better represent automated AI combat encounters.",
                category: "ui"
            }
        ]
    },
    {
        version: "v1.3.0",
        date: "September 8, 2026",
        title: "Spell Selection & Unarmored Defense Fixes",
        summary: "Fixed starting spell selection in character creation and implemented accurate Unarmored Defense calculations.",
        items: [
            {
                id: "1.3.0-1",
                title: "🔮 Starting Spell Selection Fix",
                description: "Fixed character creation spell selection step to properly query class spell lists and show available cantrips and 1st-level spells.",
                category: "spell",
                details: [
                    "Support for both 2014 and 2024 spell rule variants.",
                    "Recommended spells badges for quick onboarding."
                ]
            },
            {
                id: "1.3.0-2",
                title: "🛡️ Unarmored Defense Calculation",
                description: "Implemented custom Armor Class formulas for Barbarians (10 + DEX mod + CON mod) and Monks (10 + DEX mod + WIS mod) when unarmored.",
                category: "character"
            },
            {
                id: "1.3.0-3",
                title: "🗡️ Two-Handed & Dual-Wield Weapon Handling",
                description: "Added slot conflict validation when wielding two-handed weapons and automated stack splitting when equipping dual-wielded items.",
                category: "character"
            }
        ]
    },
    {
        version: "v1.2.0",
        date: "August 20, 2026",
        title: "Paperdoll Inventory & Equipment Packs",
        summary: "Added a visual equipment paperdoll model, encumbrance tracking, and starting equipment pack bundles.",
        items: [
            {
                id: "1.2.0-1",
                title: "👤 Paperdoll Inventory Model",
                description: "Visual inventory slots for armor, main hand, off hand, rings, amulets, and equipment slots with item icons.",
                category: "ui"
            },
            {
                id: "1.2.0-2",
                title: "🎒 Starting Equipment Packs",
                description: "Support for standard equipment packs (Dungeoneer's, Explorer's, Priest's) with automatic item unpacking into character inventory.",
                category: "character"
            },
            {
                id: "1.2.0-3",
                title: "⚖️ Encumbrance & Carrying Capacity",
                description: "Calculates total inventory weight against Strength-based encumbrance thresholds (light, medium, heavy, overloaded).",
                category: "character"
            }
        ]
    },
    {
        version: "v1.1.0",
        date: "July 15, 2026",
        title: "Combat Simulation Engine & User Accounts",
        summary: "Introduced real-time combat encounters, automated monster AI turns, and secure user accounts.",
        items: [
            {
                id: "1.1.0-1",
                title: "⚔️ Turn-Based Combat Engine",
                description: "Encounter manager with initiative rolling, turn progression, hit point modification, and action logs.",
                category: "combat"
            },
            {
                id: "1.1.0-2",
                title: "🤖 Monster AI Turns",
                description: "Automated decision-making for monsters in combat encounters based on monster stat blocks and available actions.",
                category: "combat"
            },
            {
                id: "1.1.0-3",
                title: "🔐 User Authentication & Personalization",
                description: "JWT-based authentication with personalized greetings, multi-character accounts, and protected combat sessions.",
                category: "feature"
            }
        ]
    },
    {
        version: "v1.0.0",
        date: "June 1, 2026",
        title: "5e Campaign Manager Launch",
        tag: "Major",
        summary: "Initial release of the 5e Campaign Manager with character creation, 12 classes, race bonuses, and SRD spell library.",
        items: [
            {
                id: "1.0.0-1",
                title: "🏰 Core 5e SRD System",
                description: "Full implementation of the SRD 5.1 ruleset with 12 core classes (Barbarian to Wizard), 9 playable races, and 12 backgrounds.",
                category: "feature"
            },
            {
                id: "1.0.0-2",
                title: "📜 Interactive Character Sheet",
                description: "Manage HP, stats, saving throws, skills, inventory, and spell slots in a comprehensive digital character sheet.",
                category: "character"
            },
            {
                id: "1.0.0-3",
                title: "📖 5e Spell Library",
                description: "Extensive database of over 300 5e SRD spells with filterable schools, casting times, and class assignments.",
                category: "spell"
            }
        ]
    }
];

export const CATEGORY_LABELS: Record<ChangelogCategory, { label: string; icon: string; badgeClass: string }> = {
    feature: { label: "Feature", icon: "✨", badgeClass: "bg-purple-900/60 text-purple-300 border-purple-600" },
    combat: { label: "Combat", icon: "⚔️", badgeClass: "bg-amber-900/60 text-amber-300 border-amber-600" },
    character: { label: "Character", icon: "👤", badgeClass: "bg-blue-900/60 text-blue-300 border-blue-600" },
    spell: { label: "Spell", icon: "🔮", badgeClass: "bg-indigo-900/60 text-indigo-300 border-indigo-600" },
    fix: { label: "Bug Fix", icon: "🐛", badgeClass: "bg-emerald-900/60 text-emerald-300 border-emerald-600" },
    ui: { label: "UI / UX", icon: "🎨", badgeClass: "bg-pink-900/60 text-pink-300 border-pink-600" },
};
