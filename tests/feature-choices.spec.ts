import { test, expect } from '@playwright/test';

const character = {
  id: 1, name: 'Tilda', level: 1, ruleset_version: '2024',
  character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
  race: { id: 1, name: 'human' },
  subclass: null, experience_points: 0, class_levels: [],
  stats: {
    strength: 16, dexterity: 12, constitution: 14, intelligence: 10, wisdom: 10, charisma: 8,
    hit_points: 12, max_hit_points: 12, temporary_hit_points: 0, armor_class: 16, speed: 30,
  },
  features: [{
    id: 7, name: 'Weapon Mastery', feature_type: 'class', description: 'Pick your weapons.',
    options: ['Longsword', 'Greataxe', 'Spear'], choice_limit: 2, selection: [],
  }],
};

test.describe('Choices of a class feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock-e2e-token');
      window.localStorage.setItem('user', JSON.stringify({ id: 1, username: 'adventurer', email: 'a@example.com' }));
    });
    await page.route('**/api/characters/1/**', (route) => route.fulfill({ json: {} }));
    await page.route('**/api/characters/1/', (route) => route.fulfill({ json: character }));
    await page.goto('/characters/1');
  });

  test('says that the choices are saved', async ({ page }) => {
    let sent: unknown;
    await page.route('**/api/character-features/7/', (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ json: {} });
    });
    await page.getByRole('button', { name: 'Make Choices' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('checkbox', { name: 'Longsword' }).click();
    await dialog.getByText('Spear', { exact: true }).click();
    await expect(dialog.getByText('2 / 2 Selected')).toBeVisible();
    // The row beside the name works too
    const row = dialog.getByText('Spear', { exact: true }).locator('xpath=../..');
    await row.click({ position: { x: 3, y: 3 } });
    await expect(dialog.getByText('1 / 2 Selected')).toBeVisible();
    await row.click({ position: { x: 3, y: 3 } });
    await expect(dialog.getByText('2 / 2 Selected')).toBeVisible();
    await dialog.getByRole('button', { name: 'Save Selection' }).click();
    await expect(page.getByText('Saved your choices for Weapon Mastery')).toBeVisible();
    await expect(dialog).toBeHidden();
    expect(sent).toEqual({ selection: ['Longsword', 'Spear'] });
  });

  test('says so when saving fails', async ({ page }) => {
    await page.route('**/api/character-features/7/', (route) => route.fulfill({ status: 500, json: {} }));
    await page.getByRole('button', { name: 'Make Choices' }).click();
    await page.getByRole('button', { name: 'Save Selection' }).click();
    await expect(page.getByText("Couldn't save your choices")).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});
