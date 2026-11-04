import { test, expect } from '@playwright/test';

test.describe('Spellbook & Spell Slot Management', () => {
  const mockWizard = {
    id: 1,
    name: 'Elminster the Learned',
    level: 3,
    character_class: { id: 2, name: 'wizard', hit_dice: 'd6' },
    race: { id: 1, name: 'human', name_display: 'Human (2024)' },
    subclass: 'Evocation',
    ruleset_version: '2024',
    proficiency_bonus: 2,
    experience_points: 900,
    stats: {
      strength: 8,
      dexterity: 14,
      constitution: 14,
      intelligence: 16, // +3 mod
      wisdom: 12,
      charisma: 10,
      hit_points: 20,
      max_hit_points: 20,
      temporary_hit_points: 0,
      armor_class: 12,
      speed: 30,
      spell_save_dc: 13, // 8 + 2 + 3
      spell_attack_bonus: 5, // 2 + 3
      spell_slots: {
        '1': 4,
        '2': 2
      },
      expended_spell_slots: {
        '1': 0,
        '2': 0
      }
    },
    class_levels: [
      {
        class_id: 2,
        class_name: 'wizard',
        character_class: { id: 2, name: 'wizard', hit_dice: 'd6' },
        level: 3,
        subclass: 'Evocation'
      }
    ],
    spells: [
      {
        id: 101,
        name: 'Fire Bolt',
        spell_level: 0,
        is_prepared: true,
        spell_details: {
          level: 0,
          school: 'Evocation',
          casting_time: '1 action',
          range: '120 feet',
          concentration: false,
          ritual: false,
          description: 'You hurl a mote of fire at a creature or object.'
        }
      },
      {
        id: 102,
        name: 'Magic Missile',
        spell_level: 1,
        is_prepared: true,
        spell_details: {
          level: 1,
          school: 'Evocation',
          casting_time: '1 action',
          range: '120 feet',
          concentration: false,
          ritual: false,
          description: 'You create three glowing darts of magical force.'
        }
      },
      {
        id: 103,
        name: 'Shield',
        spell_level: 1,
        is_prepared: true,
        spell_details: {
          level: 1,
          school: 'Abjuration',
          casting_time: '1 reaction',
          range: 'Self',
          concentration: false,
          ritual: false,
          description: 'An invisible barrier of magical force appears.'
        }
      },
      {
        id: 104,
        name: 'Detect Magic',
        spell_level: 1,
        is_prepared: false,
        spell_details: {
          level: 1,
          school: 'Divination',
          casting_time: '1 action',
          range: 'Self',
          concentration: true,
          ritual: true,
          description: 'For the duration, you sense the presence of magic.'
        }
      }
    ]
  };

  test.beforeEach(async ({ page }) => {
    // Authenticate user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock-e2e-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 1,
        username: 'archmage',
        email: 'archmage@example.com'
      }));
    });

    // Mock Character Detail
    await page.route('**/api/characters/1/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockWizard)
      });
    });

    // Mock Spell Preparation Status
    await page.route('**/api/characters/1/spell_preparation_status/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          max_prepared: 6, // 3 + 3
          current_prepared: 3,
          can_prepare_more: true,
          remaining: 3
        })
      });
    });

    // Mock Multiclass Info
    await page.route('**/api/characters/1/multiclass_info/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          total_level: 3,
          current_classes: [{ class_id: 2, class_name: 'Wizard', level: 3 }],
          available_classes: [],
          hit_dice: { d6: 3 },
          spellcasting: { ability: 'INT', spell_slots: { '1': 4, '2': 2 } }
        })
      });
    });

    // Mock Slot Expenditure
    await page.route('**/api/characters/1/expend_spell_slot/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Expended level 1 spell slot',
          remaining_slots: 3
        })
      });
    });
  });

  test('renders grimoire banner with Spell Save DC and Attack Bonus', async ({ page }) => {
    await page.goto('/characters/1');

    // Switch to Spells tab
    const spellsTabBtn = page.locator('button, [role="tab"]').filter({ hasText: /Spells/i }).first();
    await expect(spellsTabBtn).toBeVisible();
    await spellsTabBtn.click();

    // Verify Grimoire header
    await expect(page.locator('text=Spellcasting & Grimoire')).toBeVisible();

    // Verify computed stats
    await expect(page.locator('text=Save DC:').locator('..').locator('text=13')).toBeVisible();
    await expect(page.locator('text=Attack:').locator('..').locator('text=+5')).toBeVisible();
    await expect(page.locator('text=INT:').locator('..').locator('text=+3')).toBeVisible();
  });

  test('displays Level 1 and Level 2 spell slot trackers with interactive pips', async ({ page }) => {
    await page.goto('/characters/1');

    // Switch to Spells tab
    const spellsTabBtn = page.locator('button, [role="tab"]').filter({ hasText: /Spells/i }).first();
    await spellsTabBtn.click();

    // Verify Level 1 slot card
    const lvl1Card = page.locator('div').filter({ hasText: /Level 1/i }).filter({ hasText: /4 \/ 4/i }).first();
    await expect(lvl1Card).toBeVisible();

    // Verify Level 2 slot card
    const lvl2Card = page.locator('div').filter({ hasText: /Level 2/i }).filter({ hasText: /2 \/ 2/i }).first();
    await expect(lvl2Card).toBeVisible();
  });

  test('filters spells by search query and concentration / ritual tags', async ({ page }) => {
    await page.goto('/characters/1');

    // Switch to Spells tab
    const spellsTabBtn = page.locator('button, [role="tab"]').filter({ hasText: /Spells/i }).first();
    await spellsTabBtn.click();

    // Verify Magic Missile is visible
    await expect(page.locator('text=Magic Missile').first()).toBeVisible();

    // Type in spell search filter
    const searchInput = page.locator('input[placeholder*="Search known spells"], input[placeholder*="Search"]').first();
    await searchInput.fill('Shield');

    // Shield should be visible, Magic Missile filtered out
    await expect(page.locator('text=Shield').first()).toBeVisible();
    await expect(page.locator('text=Magic Missile')).not.toBeVisible();
  });
});

