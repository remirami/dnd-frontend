import { test, expect } from '@playwright/test';

const version = (id: number, name: string, price = '4,000 GP') => ({ id, name, price });
const entry = (name: string, kind: string, rarity: string, details = {}) => ({
  name, kind, rarity, requires_attunement: false, summary: '', in_fights: null, versions: [version(1, name)], ...details,
});
const catalog = [
  entry('Belt of Giant Strength', 'wondrous', 'rare', { in_fights: 'all', versions: [version(4, 'Belt of Giant Strength (Hill)')] }),
  entry('Flame Tongue', 'weapon', 'rare', {
    in_fights: 'part', requires_attunement: true, versions: [version(20, 'Flame Tongue Longsword'), version(21, 'Flame Tongue Rapier')],
  }),
  entry('Rapier', 'weapon', 'ordinary', { summary: '1d8 piercing', versions: [version(2, 'Rapier', '25 GP')] }),
  entry('Wand of Fireballs', 'wand', 'rare', { in_fights: 'none', versions: [version(3, 'Wand of Fireballs')] }),
];
const rapier = {
  id: 21, name: 'Flame Tongue Rapier', rarity: 'rare', is_magical: true, weight: '2.00', price: '4,025 GP', in_fights: 'part',
  requires_attunement: true, attunement_by: '', damage_dice: '1d8', damage_type: 'Piercing', weapon_type_display: 'Martial Melee',
  properties: [{ name: 'Finesse' }], magic: { bonus_to_hit: 0, bonus_to_damage: 0, bonus_to_ac: 0, bonus_to_saves: 0, charges: null, recharge: '' },
  description: 'Flames engulf the blade.\n\n| Size | Light |\n| --- | --- |\n| Small | 40 feet |\n\nRoll for its color:\n1d4 | Color\n1 | Blue',
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('token', 'mock-e2e-token');
    window.localStorage.setItem('user', JSON.stringify({ id: 1, username: 'adventurer', email: 'a@example.com' }));
  });
  await page.route('**/api/items/catalog/', (route) => route.fulfill({ json: catalog }));
  await page.route('**/api/items/21/', (route) => route.fulfill({ json: rapier }));
  await page.route('**/api/characters/', (route) => route.fulfill({
    json: { results: [{ id: 7, name: 'Tilda' }, { id: 8, name: 'Bram' }] },
  }));
});

test('items can be filtered by type, rarity and what works', async ({ page }) => {
  await page.goto('/items');
  const list = page.getByRole('main').getByRole('listitem');
  await expect(list).toHaveCount(4);
  await page.getByLabel('Type').selectOption('Weapons');
  await expect(list).toHaveCount(2);
  await page.getByLabel('Rarity').selectOption('Not magical');
  await expect(list).toHaveText([/Rapier.*1d8 piercing · 25 GP/]);
  await page.getByRole('button', { name: 'Reset' }).click();
  await page.getByLabel(/Hide magic/).check();
  await expect(list).toHaveCount(2);
  await page.getByLabel('Search').fill('zzz');
  await expect(page.getByText('No items match.')).toBeVisible();
});

test('an item opens at the version that was searched for, and can be given to a character', async ({ page }) => {
  let sent: unknown;
  await page.route('**/api/characters/7/inventory/', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 201, json: {} });
  });
  await page.goto('/items?character=7');
  await expect(page.getByRole('link', { name: /Back to Tilda/ })).toBeVisible();
  await page.getByLabel('Search').fill('flame rapier');
  await page.getByRole('button', { name: /Flame Tongue/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Flame Tongue Rapier' })).toBeVisible();
  await expect(dialog.getByText('1d8 piercing')).toBeVisible();
  await expect(dialog.getByRole('cell', { name: '40 feet' })).toBeVisible();
  await expect(dialog.getByRole('columnheader', { name: 'Color', exact: true })).toBeVisible();
  await expect(dialog.getByRole('cell', { name: 'Blue' })).toBeVisible();
  await expect(dialog.getByText(/other powers don't have an effect yet/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Add to inventory' }).click();
  await expect(page.getByText("Added Flame Tongue Rapier to Tilda's inventory")).toBeVisible();
  expect(sent).toEqual({ item_id: 21, quantity: 1 });
});
