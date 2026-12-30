import { test, expect } from '@playwright/test';

const owned = (id: number, name: string, slot: string, details = {}) => ({
  id, quantity: 1, is_equipped: true, is_attuned: false, equipment_slot: slot,
  item: id, item_details: { id, name, description: '', rarity: 'rare', weight: '1.00', value: 4000, ...details },
});

const character = {
  id: 1, name: 'Tilda', level: 1, ruleset_version: '2024',
  character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
  race: { id: 1, name: 'human' },
  subclass: null, experience_points: 0, class_levels: [], features: [],
  stats: {
    strength: 16, dexterity: 12, constitution: 14, intelligence: 10, wisdom: 10, charisma: 8,
    hit_points: 12, max_hit_points: 12, temporary_hit_points: 0, armor_class: 16, speed: 30,
  },
  character_items: [
    owned(1, 'Belt of Giant Strength (Fire)', 'belt'),
    owned(2, 'Ioun Stone (Mastery)', 'other'),
  ],
};

test('a worn belt has its own slot', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('token', 'mock-e2e-token');
    window.localStorage.setItem('user', JSON.stringify({ id: 1, username: 'adventurer', email: 'a@example.com' }));
  });
  await page.route('**/api/characters/1/**', (route) => route.fulfill({ json: {} }));
  await page.route('**/api/characters/1/', (route) => route.fulfill({ json: character }));
  await page.goto('/characters/1');
  await page.getByRole('button', { name: /inventory/i }).first().click();
  // An item without a slot of its own, such as an Ioun Stone, isn't counted as one
  await expect(page.getByText('/ 12 slots filled')).toHaveText(/^1 \/ 12/);
  await expect(page.getByText('Belt', { exact: true })).toBeVisible();
  // Pointing at an item's name shows what it does
  await page.route('**/api/items/1/', (route) => route.fulfill({
    json: { ...character.character_items[0].item_details, is_magical: true, in_fights: 'all', description: 'Your Strength changes.' },
  }));
  await page.getByRole('button', { name: 'Belt of Giant Strength (Fire)', exact: true }).hover();
  await expect(page.getByRole('dialog', { name: 'About Belt of Giant Strength (Fire)' })).toContainText('Your Strength changes.');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });
});
