import { test, expect } from '@playwright/test';

test.describe('Inventory, Equipment & Carrying Capacity', () => {
  const mockFighter = {
    id: 1,
    name: 'Kallista the Bold',
    level: 2,
    character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
    race: { id: 1, name: 'human', name_display: 'Human (2024)' },
    ruleset_version: '2024',
    experience_points: 300,
    stats: {
      strength: 16, // Capacity: 16 * 15 = 240 lb
      dexterity: 12,
      constitution: 14,
      intelligence: 10,
      wisdom: 12,
      charisma: 8,
      hit_points: 20,
      max_hit_points: 20,
      temporary_hit_points: 0,
      armor_class: 18,
      speed: 30
    },
    class_levels: [
      {
        class_id: 1,
        class_name: 'fighter',
        character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
        level: 2,
        subclass: null
      }
    ],
    character_items: [
      {
        id: 1,
        item: 1,
        item_details: {
          id: 1,
          name: 'Chain Mail',
          item_type: 'armor',
          armor_class: 16,
          weight: 55,
          cost: '75 gp',
          description: 'Heavy armor made of interlocking metal rings.'
        },
        quantity: 1,
        is_equipped: true,
        equipped_slot: 'armor'
      },
      {
        id: 2,
        item: 2,
        item_details: {
          id: 2,
          name: 'Shield',
          item_type: 'armor',
          armor_class: 2,
          weight: 6,
          cost: '10 gp',
          description: 'A wooden or metal shield carried in one hand.'
        },
        quantity: 1,
        is_equipped: true,
        equipped_slot: 'off_hand'
      },
      {
        id: 3,
        item: 3,
        item_details: {
          id: 3,
          name: 'Longsword',
          item_type: 'weapon',
          damage: '1d8',
          damage_type: 'slashing',
          weight: 3,
          cost: '15 gp',
          description: 'A versatile martial melee weapon.'
        },
        quantity: 1,
        is_equipped: true,
        equipped_slot: 'main_hand'
      },
      {
        id: 4,
        item: 4,
        item_details: {
          id: 4,
          name: 'Potion of Healing',
          item_type: 'consumable',
          weight: 0.5,
          cost: '50 gp',
          description: 'Restores 2d4 + 2 hit points when consumed.'
        },
        quantity: 3,
        is_equipped: false
      }
    ]
  };

  test.beforeEach(async ({ page }) => {
    // Authenticate user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock-e2e-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 1,
        username: 'warrior',
        email: 'warrior@example.com'
      }));
    });

    // Mock Character Detail
    await page.route('**/api/characters/1/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockFighter)
      });
    });

    // Mock Multiclass Info
    await page.route('**/api/characters/1/multiclass_info/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          total_level: 2,
          current_classes: [{ class_id: 1, class_name: 'Fighter', level: 2 }],
          available_classes: []
        })
      });
    });

    // Mock Item Search
    await page.route('**/api/items/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          count: 1,
          results: [
            {
              id: 99,
              name: 'Dagger',
              item_type: 'weapon',
              weight: 1,
              cost: '2 gp',
              description: 'A light, finesse thrown dagger.'
            }
          ]
        })
      });
    });
  });

  test('inventory renders carrying capacity gauge and weight totals', async ({ page }) => {
    await page.goto('/characters/1');

    // Switch to Inventory tab
    const invTabBtn = page.locator('button, [role="tab"]').filter({ hasText: /Inventory/i }).first();
    await expect(invTabBtn).toBeVisible();
    await invTabBtn.click();

    // Verify Weight indicator (55 + 6 + 3 + 1.5 = 65.5 / 240 lb)
    await expect(page.locator('text=Weight:')).toBeVisible();
    await expect(page.locator('text=240 lb')).toBeVisible();
  });

  test('equipment paperdoll displays equipped armor and weapons', async ({ page }) => {
    await page.goto('/characters/1');

    // Switch to Inventory tab
    const invTabBtn = page.locator('button, [role="tab"]').filter({ hasText: /Inventory/i }).first();
    await invTabBtn.click();

    // Verify equipped items are rendered on sheet / paperdoll
    await expect(page.locator('text=Chain Mail').first()).toBeVisible();
    await expect(page.locator('text=Shield').first()).toBeVisible();
    await expect(page.locator('text=Longsword').first()).toBeVisible();
  });

  test('category filters toggle item display and search input queries items', async ({ page }) => {
    await page.goto('/characters/1');

    // Switch to Inventory tab
    const invTabBtn = page.locator('button, [role="tab"]').filter({ hasText: /Inventory/i }).first();
    await invTabBtn.click();

    // Verify filter buttons exist
    const weaponsFilter = page.locator('button').filter({ hasText: /Weapons/i }).first();
    await expect(weaponsFilter).toBeVisible();
    await weaponsFilter.click();

    // Search items input
    const searchInput = page.locator('input[placeholder*="Search items"]').first();
    await expect(searchInput).toBeVisible();
    await searchInput.fill('Dagger');

    // Dropdown results should appear
    await expect(page.locator('text=Dagger').first()).toBeVisible();
  });

  test('the owner chooses what a ring of resistance protects against', async ({ page }) => {
    const ring = {
      id: 9, item: 9, quantity: 1, is_equipped: true, is_attuned: false, equipment_slot: 'ring', chosen_type: '',
      item_details: {
        id: 9, name: 'Ring of Resistance', item_type: 'ring', weight: 0, rarity: 'rare', is_magical: true, properties: [],
        description: 'You have Resistance to one damage type.', power: 'Resist the damage type you choose', in_fights: 'all',
        type_choices: ['cold', 'fire']
      }
    };
    await page.route('**/api/characters/1/', (route) =>
      route.fulfill({ json: { ...mockFighter, character_items: [ring] } }));
    await page.route('**/api/characters/1/choose_item_type/', async (route) => {
      expect(route.request().postDataJSON()).toEqual({ character_item_id: 9, damage_type: 'fire' });
      ring.chosen_type = 'fire';
      await route.fulfill({ json: { message: 'Ring of Resistance now protects against fire', chosen_type: 'fire' } });
    });
    await page.goto('/characters/1');
    await page.locator('button, [role="tab"]').filter({ hasText: /Inventory/i }).first().click();
    await page.getByText('Choose a damage type').click();
    await expect(page.getByText('Resist the damage type you choose')).toBeVisible();
    await page.getByLabel('Protects against').selectOption('fire');
    await expect(page.getByText('now protects against fire')).toBeVisible();
    await expect(page.getByLabel('Protects against')).toHaveValue('fire');
    await page.keyboard.press('Escape');
    await expect(page.getByText('Resists fire')).toBeVisible();
  });

  test('a wand shows the charges it has left', async ({ page }) => {
    const wand = {
      id: 10, item: 10, quantity: 1, is_equipped: false, is_attuned: false, charges_left: 1,
      item_details: {
        id: 10, name: 'Wand of Magic Missiles', item_type: 'wand', weight: 1, rarity: 'uncommon', is_magical: true, properties: [],
        description: 'This wand has 7 charges.', in_fights: 'all'
      }
    };
    await page.route('**/api/characters/1/', (route) =>
      route.fulfill({ json: { ...mockFighter, character_items: [wand] } }));
    await page.goto('/characters/1');
    await page.locator('button, [role="tab"]').filter({ hasText: /Inventory/i }).first().click();
    await expect(page.getByText('1 charge left')).toBeVisible();
  });

  test('the owner of a spell scroll chooses its spell', async ({ page }) => {
    const scroll = {
      id: 11, item: 11, quantity: 2, is_equipped: false, is_attuned: false, scroll_spells: ['Fly'],
      item_details: {
        id: 11, name: 'Spell Scroll (Level 3)', item_type: 'scroll', weight: 0, rarity: 'uncommon', is_magical: true, properties: [],
        description: 'A scroll.', in_fights: 'all', power: 'Cast the spell on it'
      }
    };
    await page.route('**/api/characters/1/', (route) =>
      route.fulfill({ json: { ...mockFighter, character_items: [scroll] } }));
    await page.route('**/api/characters/1/scroll_spells/**', (route) => {
      if (route.request().method() === 'GET') return route.fulfill({ json: { spells: ['Fireball', 'Fly'] } });
      const { character_item_id, spell } = route.request().postDataJSON();
      expect(character_item_id).toBe(11);
      scroll.scroll_spells = ['Fly', spell];
      return route.fulfill({ json: { message: `The scroll now holds ${spell}`, scroll_spells: scroll.scroll_spells } });
    });
    await page.goto('/characters/1');
    await page.locator('button, [role="tab"]').filter({ hasText: /Inventory/i }).first().click();
    await page.getByText('Choose a spell').click();
    await page.getByLabel('Spell for another scroll').selectOption('Fireball');
    await expect(page.getByText('The scroll now holds Fireball')).toBeVisible();
    await expect(page.getByLabel('Spell for another scroll')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toContainText('On the scrolls: Fly, Fireball');
  });
});
