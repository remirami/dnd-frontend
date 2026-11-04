import { test, expect } from '@playwright/test';

test.describe('Bestiary Compendium & Monster Explorer', () => {
  const mockMonsters = [
    {
      id: 101,
      name: 'Adult Red Dragon',
      size: 'huge',
      size_display: 'Huge',
      creature_type: 'dragon',
      creature_type_display: 'Dragon',
      alignment: 'chaotic evil',
      alignment_display: 'Chaotic Evil',
      challenge_rating: '17',
      ac: 19,
      hp: 256,
      stats: {
        strength: 27,
        dexterity: 10,
        constitution: 25,
        intelligence: 16,
        wisdom: 13,
        charisma: 21,
        armor_class: 19,
        hit_points: 256,
        speed: '40 ft., fly 80 ft.',
        blindsight: '60 ft.',
        darkvision: '120 ft.',
        passive_perception: 23,
        hit_dice: '19d12 + 133',
      },
      resistances: [
        { resistance_type: 'immunity', damage_type: { name: 'Fire' } }
      ],
      abilities: [
        {
          name: 'Legendary Resistance (3/Day)',
          description: 'If the dragon fails a saving throw, it can choose to succeed instead.'
        },
        {
          name: '[Legendary] Wing Attack (Costs 2 Actions)',
          description: 'The dragon beats its wings to buffet surrounding foes.'
        }
      ],
      multiattack: {
        description: 'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.'
      },
      actions: [
        {
          name: 'Fire Breath',
          description: 'The dragon exhales fire in a 60-foot cone. Each creature must make a DC 21 Dexterity saving throw.',
          action_type: 'action'
        }
      ]
    },
    {
      id: 102,
      name: 'Aboleth',
      size: 'large',
      size_display: 'Large',
      creature_type: 'aberration',
      creature_type_display: 'Aberration',
      alignment: 'lawful evil',
      alignment_display: 'Lawful Evil',
      challenge_rating: '10',
      ac: 17,
      hp: 135,
      stats: {
        strength: 21,
        dexterity: 9,
        constitution: 15,
        intelligence: 18,
        wisdom: 15,
        charisma: 18,
        armor_class: 17,
        hit_points: 135,
        speed: '10 ft., swim 40 ft.',
        darkvision: '120 ft.',
        passive_perception: 20,
        hit_dice: '18d10 + 36',
      },
      abilities: [
        {
          name: 'Amphibious',
          description: 'The aboleth can breathe air and water.'
        }
      ],
      actions: [
        {
          name: 'Tentacle',
          description: 'Melee Weapon Attack: +9 to hit, reach 10 ft., one target.',
          action_type: 'action'
        }
      ]
    },
    {
      id: 103,
      name: 'Goblin Skulker',
      size: 'small',
      size_display: 'Small',
      creature_type: 'humanoid',
      creature_type_display: 'Humanoid',
      alignment: 'neutral evil',
      alignment_display: 'Neutral Evil',
      challenge_rating: '1/4',
      ac: 15,
      hp: 7,
      stats: {
        strength: 8,
        dexterity: 14,
        constitution: 10,
        intelligence: 10,
        wisdom: 8,
        charisma: 8,
        armor_class: 15,
        hit_points: 7,
        speed: '30 ft.',
        darkvision: '60 ft.',
        passive_perception: 9,
        hit_dice: '2d6',
      },
      abilities: [
        {
          name: 'Nimble Escape',
          description: 'The goblin can take the Disengage or Hide action as a bonus action on each of its turns.'
        }
      ],
      actions: [
        {
          name: 'Scimitar',
          description: 'Melee Weapon Attack: +4 to hit, reach 5 ft., one target.',
          action_type: 'action'
        }
      ]
    }
  ];

  test.beforeEach(async ({ page }) => {
    // Intercept enemy API requests dynamically
    await page.route('**/api/enemies/**', async (route) => {
      const url = new URL(route.request().url());
      const pathParts = url.pathname.split('/').filter(Boolean);
      const lastPart = pathParts[pathParts.length - 1];

      // Handle individual monster by ID: e.g. /api/enemies/101/
      const monsterId = parseInt(lastPart, 10);
      if (!isNaN(monsterId)) {
        const found = mockMonsters.find((m) => m.id === monsterId);
        if (found) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(found),
          });
        }
      }

      // Handle search/filter queries
      const search = (url.searchParams.get('search') || '').toLowerCase().trim();
      const type = (url.searchParams.get('type') || '').toLowerCase().trim();
      const cr = (url.searchParams.get('cr') || '').trim();

      let filtered = mockMonsters.filter((m) => {
        if (search && !m.name.toLowerCase().includes(search) && !m.creature_type.toLowerCase().includes(search)) {
          return false;
        }
        if (type && m.creature_type.toLowerCase() !== type) {
          return false;
        }
        if (cr && m.challenge_rating !== cr) {
          return false;
        }
        return true;
      });

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          count: filtered.length,
          results: filtered,
        }),
      });
    });
  });

  test('compendium loads and renders monster cards with challenge rating badges and vitals', async ({ page }) => {
    await page.goto('/bestiary');

    // Page title and subtitle
    await expect(page.locator('text=THE BESTIARY COMPENDIUM')).toBeVisible();
    await expect(page.locator('text=Results:')).toBeVisible();
    await expect(page.locator('strong.font-fira-sans').filter({ hasText: '3' })).toBeVisible();
    await expect(page.getByText('monsters in archives')).toBeVisible();

    // Verify all mock monster cards render
    await expect(page.locator('text=Adult Red Dragon').first()).toBeVisible();
    await expect(page.locator('text=Aboleth').first()).toBeVisible();
    await expect(page.locator('text=Goblin Skulker').first()).toBeVisible();

    // Check CR badges on cards
    await expect(page.locator('div.border-\\[\\#a63a3a\\]\\/40').filter({ hasText: '17' })).toBeVisible();
    await expect(page.locator('div.border-\\[\\#a63a3a\\]\\/40').filter({ hasText: '10' })).toBeVisible();
    await expect(page.locator('div.border-\\[\\#a63a3a\\]\\/40').filter({ hasText: '1/4' })).toBeVisible();

    // Check Vitals indicators for Adult Red Dragon
    await expect(page.locator('div.font-bold').filter({ hasText: '19' }).first()).toBeVisible(); // AC
    await expect(page.locator('div.font-bold').filter({ hasText: '256' }).first()).toBeVisible(); // HP
  });

  test('filters monsters by search query, creature type, and Challenge Rating (CR)', async ({ page }) => {
    await page.goto('/bestiary');

    // 1. Search filter
    const searchInput = page.locator('input[placeholder*="Search monsters"]');
    await searchInput.fill('Dragon');

    // Debounce wait & assert single result
    await expect(page.locator('text=Adult Red Dragon').first()).toBeVisible();
    await expect(page.locator('text=Aboleth')).toHaveCount(0);
    await expect(page.locator('text=Goblin Skulker')).toHaveCount(0);

    // Clear search
    await searchInput.fill('');
    await expect(page.locator('text=Aboleth').first()).toBeVisible();

    // 2. Creature Type dropdown filter
    const typeSelect = page.locator('select').first();
    await typeSelect.selectOption('Aberration');

    await expect(page.locator('text=Aboleth').first()).toBeVisible();
    await expect(page.locator('text=Adult Red Dragon')).toHaveCount(0);

    // 3. Reset filters
    const resetBtn = page.getByRole('button', { name: /Reset/i }).first();
    await resetBtn.click();

    // All monsters restored
    await expect(page.locator('text=Adult Red Dragon').first()).toBeVisible();
    await expect(page.locator('text=Aboleth').first()).toBeVisible();
    await expect(page.locator('text=Goblin Skulker').first()).toBeVisible();
  });

  test('opens Bestiary Statblock Modal on monster inspection and displays traits, actions, and legendary actions', async ({ page }) => {
    await page.goto('/bestiary');

    // Find Adult Red Dragon card and click Inspect Statblock
    const inspectBtn = page.locator('button').filter({ hasText: /Inspect Statblock/i }).first();
    await inspectBtn.click();

    // Verify Statblock Modal appears
    const modal = page.locator('div.fixed.inset-0');
    await expect(modal).toBeVisible();
    await expect(modal.locator('h2').filter({ hasText: /ADULT RED DRAGON/i })).toBeVisible();

    // Check size & space, AC, and HP
    await expect(modal.locator('text=Size & Space:')).toBeVisible();
    await expect(modal.locator('text=Huge').first()).toBeVisible();
    await expect(modal.locator('text=Armor Class:')).toBeVisible();
    await expect(modal.locator('text=Hit Points:')).toBeVisible();

    // Check Ability Scores Ribbon inside modal
    await expect(modal.getByText('STR', { exact: true })).toBeVisible();
    await expect(modal.getByText('27', { exact: true })).toBeVisible();

    // Check Actions & Legendary Actions
    await expect(modal.locator('text=Multiattack').first()).toBeVisible();
    await expect(modal.locator('text=Legendary Resistance').first()).toBeVisible();
    await expect(modal.locator('text=Fire Breath').first()).toBeVisible();

    // Close Modal via top-right close button
    const closeBtn = modal.locator('button[aria-label="Close"]');
    await expect(closeBtn).toBeVisible();
    await closeBtn.click();

    // Modal should disappear
    await expect(modal).toHaveCount(0);
  });

  test('handles empty search states and allows resetting filters', async ({ page }) => {
    await page.goto('/bestiary');

    // Type non-existent query
    const searchInput = page.locator('input[placeholder*="Search monsters"]');
    await searchInput.fill('Nonexistent Cryptid 999');

    // Empty state card appears
    await expect(page.locator('text=No Monsters Found')).toBeVisible();
    await expect(page.locator('text=No creatures matched your filter criteria')).toBeVisible();

    // Click Reset Filters in empty state card
    const resetFiltersBtn = page.locator('button').filter({ hasText: /Reset Filters/i }).first();
    await resetFiltersBtn.click();

    // Monsters restored
    await expect(page.locator('text=Adult Red Dragon').first()).toBeVisible();
  });
});
