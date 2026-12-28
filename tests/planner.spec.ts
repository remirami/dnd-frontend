import { test, expect } from '@playwright/test';

const hero = { id: 3, name: 'Valeros', level: 3, total_level: 5, character_class: { name: 'fighter' } };
const ogre = { enemy_id: 7, count: 2, name: 'Ogre', challenge_rating: '2', creature_type: 'giant' };
const plan = {
  id: 1, name: 'Bridge ambush', notes: 'At dusk', heroes: [3], extra_levels: [4], monsters: [ogre],
  party: [5, 4], difficulty: 'moderate', updated_at: '2026-12-28T12:00:00Z',
};

test.describe('Encounter planner', () => {
  let sent: { method: string; path: string; body: Record<string, unknown> }[];
  let startLimit: boolean;

  test.beforeEach(async ({ page }) => {
    sent = [];
    startLimit = false;
    await page.addInitScript(() => localStorage.setItem('token', 'mock-e2e-token'));
    await page.route('**/api/characters/**', (route) => route.fulfill({ json: { results: [hero] } }));
    await page.route('**/api/enemies/**', (route) => route.fulfill({
      json: { results: [{ id: 9, name: 'Zombie', challenge_rating: '1/4', creature_type: 'undead' }] },
    }));
    await page.route('**/api/encounters/rate/', (route) => route.fulfill({ json: {
      budgets: { low: 500, moderate: 750, high: 1100 }, total_xp: 900, difficulty: 'high', unrated: 0, above_level: [], many_monsters: false,
    } }));
    await page.route('**/api/encounter-plans/**', (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname.replace('/api/encounter-plans/', '');
      if (request.method() === 'GET') return route.fulfill({ json: [plan] });
      const body = request.postDataJSON() ?? {};
      sent.push({ method: request.method(), path, body });
      if (request.method() === 'DELETE') return route.fulfill({ status: 204 });
      if (path === 'start/') {
        return startLimit && !body.auto_delete_oldest
          ? route.fulfill({ status: 400, json: { error: 'Active combat limit reached.', code: 'ACTIVE_LIMIT_REACHED' } })
          : route.fulfill({ status: 201, json: { session_id: 42 } });
      }
      return route.fulfill({ json: { ...body, id: path ? 1 : 2, party: [5], difficulty: 'high', updated_at: '' } });
    });
    await page.goto('/planner');
  });

  test('builds and saves a new plan', async ({ page }) => {
    const save = page.getByRole('button', { name: 'Save plan' });
    await page.getByRole('button', { name: /Valeros/ }).click();
    await page.getByLabel('Add a hero by level:').selectOption('3');
    await page.getByRole('button', { name: 'Add hero' }).click();
    await expect(page.getByText('Heroes: 2/6')).toBeVisible();

    await page.getByPlaceholder(/Search monsters/).fill('zom');
    await page.getByText('+ Add').click();
    await page.getByRole('button', { name: 'One Zombie more' }).click();
    await expect(page.getByRole('status', { name: 'Encounter difficulty' })).toContainText('High');
    await expect(save).toBeDisabled();
    await page.getByLabel('Name').fill('Crypt');
    await save.click();
    await expect(page.getByText('"Crypt" is saved.')).toBeVisible();
    expect(sent).toEqual([{ method: 'POST', path: '', body: {
      name: 'Crypt', notes: '', heroes: [3], extra_levels: [3],
      monsters: [{ enemy_id: 9, count: 2, name: 'Zombie', challenge_rating: '1/4', creature_type: 'undead' }],
    } }]);
    await expect(page.getByRole('list', { name: 'Saved plans' }).getByRole('listitem')).toHaveCount(2);
  });

  test('opens, changes and deletes a plan, and asks before it discards changes', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Bridge ambush' }).click();
    await expect(page.getByLabel('Notes')).toHaveValue('At dusk');
    await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    await page.getByRole('button', { name: 'One Ogre fewer' }).click();

    await page.getByRole('button', { name: 'New plan' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    // Unsaved work survives a look at another page
    await page.reload();
    await expect(page.getByText('with unsaved changes')).toBeVisible();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect.poll(() => sent.at(-1)).toMatchObject({ method: 'PUT', path: '1/', body: { monsters: [{ enemy_id: 7, count: 1 }] } });

    await page.getByRole('button', { name: 'Delete Bridge ambush' }).click();
    await page.getByRole('button', { name: 'Delete plan' }).click();
    await expect(page.getByRole('list', { name: 'Saved plans' })).toHaveCount(0);
    await expect(page.getByLabel('Name')).toHaveValue('');
  });

  test('sets up a fight, and asks before it deletes an old one', async ({ page }) => {
    startLimit = true;
    await page.getByRole('button', { name: 'Open Bridge ambush' }).click();
    await page.getByRole('button', { name: 'Set up this fight' }).click();
    await page.getByRole('button', { name: 'Delete oldest & start' }).click();
    await expect(page).toHaveURL(/\/combat\/42\/setup/);
    expect(sent.map(({ body }) => body.auto_delete_oldest)).toEqual([false, true]);
  });
});
