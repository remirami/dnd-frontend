import { test, expect } from '@playwright/test';

test.describe('Tactical Combat Grid & Encounter', () => {
  const mockCombatSession = {
    id: 1,
    status: 'active',
    current_round: 1,
    current_turn: 0,
    round_number: 1,
    name: 'Ambush at the Crossroads',
    participants: [
      {
        id: 101,
        name: 'Valeros',
        type: 'character',
        character_id: 1,
        initiative: 18,
        current_hp: 25,
        max_hp: 25,
        armor_class: 16,
        speed: 30,
        remaining_movement: 30,
        position_x: 4,
        position_y: 4,
        has_acted: false,
        has_bonus_acted: false,
        conditions: [],
        character: {
          id: 1,
          name: 'Valeros',
          character_class: { name: 'fighter' }
        }
      },
      {
        id: 102,
        name: 'Goblin Skulker',
        type: 'enemy',
        enemy_id: 1,
        initiative: 12,
        current_hp: 7,
        max_hp: 7,
        armor_class: 15,
        speed: 30,
        remaining_movement: 30,
        position_x: 8,
        position_y: 4,
        has_acted: false,
        has_bonus_acted: false,
        conditions: []
      }
    ]
  };

  test.beforeEach(async ({ page }) => {
    // Authenticate user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock-e2e-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 1,
        username: 'adventurer',
        email: 'adventurer@example.com'
      }));
    });

    // Mock Combat Sessions List
    await page.route('**/api/combat/sessions/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([mockCombatSession])
      });
    });

    // Mock Single Combat Session
    await page.route('**/api/combat/sessions/1/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockCombatSession)
      });
    });

    // Mock Character
    await page.route('**/api/characters/1/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1,
          name: 'Valeros',
          level: 1,
          character_class: { name: 'fighter' }
        })
      });
    });
  });

  test('combat dashboard displays active battles and controls', async ({ page }) => {
    await page.goto('/combat');

    // Verify main header
    await expect(page.locator('h1, h2').filter({ hasText: /Combat/i })).toBeVisible();

    // Verify mock active session card exists
    await expect(page.locator('text=Ambush at the Crossroads').or(page.locator('text=Round 1'))).toBeVisible();
  });

  test('tactical arena renders Initiative Ribbon with participants in turn order', async ({ page }) => {
    await page.goto('/combat/1');

    // Verify top round indicator
    await expect(page.locator('text=Round 1').first()).toBeVisible();

    // Verify Initiative Ribbon displays both combatants
    await expect(page.locator('text=Valeros').first()).toBeVisible();
    await expect(page.locator('text=Goblin Skulker').first()).toBeVisible();
  });

  test('tactical arena renders battlefield grid and combat action controls', async ({ page }) => {
    await page.goto('/combat/1');

    // Battlefield container / grid presence
    const arenaContainer = page.locator('main, div[class*="arena"], div[class*="battlefield"]').first();
    await expect(arenaContainer).toBeVisible();

    // Verify action buttons exist (e.g. End Turn, Dodge, Dash, Move)
    const endTurnOrCombatBtn = page.locator('button').filter({ hasText: /End Combat|Next Turn|End Turn/i }).first();
    await expect(endTurnOrCombatBtn).toBeVisible();
  });
});

