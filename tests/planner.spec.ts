import { test, expect } from '@playwright/test';

const hero = { id: 3, name: 'Valeros', level: 3, total_level: 5, character_class: { name: 'fighter' } };
const ogre = { enemy_id: 7, count: 2, name: 'Ogre', challenge_rating: '2', creature_type: 'giant' };
const plan = {
  id: 1, name: 'Bridge ambush', notes: 'At dusk', heroes: [3], extra_levels: [4], extra_classes: ['cleric'], monsters: [ogre],
  party: [5, 4], difficulty: 'moderate', updated_at: '2026-12-28T12:00:00Z',
};

const report = {
  fights: 200, win_rate: 72, margin: 7, undecided: 0, rounds: 4.4,
  heroes: [
    { name: 'Valeros', level: 5, class: 'fighter', typical: false, damage: 25.1, hit_chance: 77, taken: 30, healed: 12.3, drops: 41, damage_to: [25.1] },
    { name: 'Cleric', level: 4, class: 'cleric', typical: true, damage: 14, hit_chance: 65, taken: 20, healed: 9, drops: 20, damage_to: [null] },
  ],
  monsters: [{ name: 'Ogre', count: 2, damage: 7.5, hit_chance: 45, rounds_up: 2.1, knockouts: 0.61, damage_to: [8.2, 6.6] }],
  remarks: ["The 2 Ogres are resistant to Valeros' Longsword."],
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
      if (path === 'simulate/') return route.fulfill({ json: report });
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
    await page.getByLabel('Class').selectOption('wizard');
    await page.getByRole('button', { name: 'Add hero' }).click();
    await expect(page.getByText('Level 3 Wizard')).toBeVisible();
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
      name: 'Crypt', notes: '', heroes: [3], extra_levels: [3], extra_classes: ['wizard'],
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

  test('simulates a fight, and notices when it has changed since', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Bridge ambush' }).click();
    await page.getByRole('button', { name: 'Simulate this fight' }).click();
    const result = page.getByRole('region', { name: 'Fight simulation' });
    await expect(result).toContainText('72%');
    await expect(result).toContainText("The 2 Ogres are resistant to Valeros' Longsword.");
    await expect(result.getByRole('table', { name: 'Heroes', exact: true }).getByRole('row', { name: /Valeros/ })).toContainText('25.1');
    await expect(result.getByRole('table', { name: 'Damage to monsters' }).getByRole('row', { name: /Cleric/ })).toContainText('–');
    expect(sent.at(-1)).toMatchObject({ path: 'simulate/', body: {
      heroes: [3], extra_levels: [4], extra_classes: ['cleric'], monsters: [{ enemy_id: 7, count: 2 }],
    } });

    await page.getByRole('button', { name: 'One Ogre more' }).click();
    await expect(result).toContainText('You changed the fight');
    await page.getByRole('button', { name: 'Simulate again' }).click();
    await expect(result).not.toContainText('You changed the fight');
  });

  test('explains the budget, with a mouse and with a click', async ({ page }) => {
    await page.route('**/api/encounters/suggest/', (route) => route.fulfill({ json: {
      budgets: { low: 500, moderate: 750, high: 1100 },
      suggestions: [{ style: 'group', style_label: 'Small group', difficulty: 'moderate', total_xp: 690, budget_used: 92,
        monsters: [{ ...ogre, xp: 450, above_level: false, dangerous_spells: false }] }],
    } }));
    await page.getByRole('button', { name: 'Open Bridge ambush' }).click();
    await expect(page.getByText('Moderate: Could go badly without healing.')).toBeVisible();
    await page.getByRole('button', { name: 'High', exact: true }).click();
    await expect(page.getByText('High: Could be lethal for one or more heroes.')).toBeVisible();
    await page.getByRole('button', { name: 'Suggest fights' }).click();
    const hint = page.getByRole('dialog', { name: 'What the budget means' });

    await page.getByRole('button', { name: '92% of the budget' }).hover();
    await expect(hint).toContainText('uses 92% of the Moderate budget');
    await expect(hint).toContainText('750 XP');
    await page.getByLabel('Name').hover();
    await expect(hint).toHaveCount(0);

    await page.getByRole('button', { name: '900 / 1,100 XP' }).click();
    await expect(hint).toContainText('These monsters cost 900 XP');
    await page.keyboard.press('Escape');
    await expect(hint).toHaveCount(0);
  });

  test('shows what a monster can do', async ({ page }) => {
    let requests = 0;
    await page.route('**/api/enemies/7/', (route) => {
      requests += 1;
      return requests === 1 ? route.fulfill({ status: 500, json: {} }) : route.fulfill({ json: {
        id: 7, name: 'Ogre', size: 'L', size_display: 'Large', creature_type: 'giant', creature_type_display: 'Giant', alignment: 'CE',
        challenge_rating: '2', hp: 68, ac: 11, stats: { hit_points: 68, armor_class: 11, speed: '40 ft.', strength: 19, dexterity: 8 },
        resistances: [{ id: 1, resistance_type: 'resistance', damage_type: { name: 'Cold' } }],
        actions: [{ id: 1, name: 'Greatclub', description: '', action_type: 'action', attack_bonus: 6, has_recharge: false,
          damage_rolls: [{ id: 1, formula: '2d8+4 bludgeoning', damage_type_name: 'bludgeoning' }] },
        { id: 2, name: 'Spellcasting', description: 'The ogre casts a spell:\n\nAt Will: Light\n\n1/Day Each: Fly, Fireball', action_type: 'action', has_recharge: false, damage_rolls: [] }],
      } });
    });
    await page.getByRole('button', { name: 'Open Bridge ambush' }).click();
    // The meter appears above the monster, which would move it away from the mouse
    await expect(page.getByText('Difficulty: High')).toBeVisible();
    const name = page.getByLabel('Monsters in this plan').getByRole('button', { name: 'Ogre', exact: true });
    const card = page.getByRole('dialog', { name: 'About Ogre' });

    await name.hover();
    await expect(card).toContainText("Couldn't load this monster");
    await page.getByLabel('Name').hover();
    await expect(card).toHaveCount(0);

    await name.hover();
    await expect(card).toContainText('AC 11 · HP 68 · Speed 40 ft.');
    await expect(card).toContainText('+6 to hit · 2d8+4 bludgeoning');
    await expect(card).toContainText('Resists cold');
    await expect(card).toContainText('At Will: Light · 1/Day Each: Fly, Fireball');
    // The mouse can move into the card
    await card.getByRole('button', { name: 'Full stat block' }).click();
    await expect(card).toHaveCount(0);
    await expect(page.getByText('Damage Resistances:')).toBeVisible();
    await page.getByRole('button', { name: 'Close Statblock' }).click();

    await name.focus();
    await page.keyboard.press('Enter');
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toHaveCount(0);
    expect(requests).toBe(2);
  });

  test('shows a monster in the search, where a mouse click still adds it', async ({ page }) => {
    await page.route('**/api/enemies/9/', (route) => route.fulfill({ json: {
      id: 9, name: 'Zombie', size: 'M', size_display: 'Medium', creature_type: 'undead', alignment: 'NE', challenge_rating: '1/4', hp: 15, ac: 8, actions: [],
    } }));
    await page.getByPlaceholder(/Search monsters/).fill('zom');
    const name = page.getByRole('button', { name: 'Zombie', exact: true }).first();
    const card = page.getByRole('dialog', { name: 'About Zombie' });
    await expect(page.getByText('undead', { exact: true })).toBeVisible();
    const planned = page.getByLabel('Monsters in this plan').getByRole('listitem');

    await name.hover();
    await expect(card).toContainText('AC 8 · HP 15');
    // Nothing in the card or the stat block adds the monster
    await card.getByRole('button', { name: 'Full stat block' }).click();
    await page.getByRole('button', { name: 'Close Statblock' }).click();
    await name.focus();
    await page.keyboard.press('Enter');
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(planned).toHaveCount(0);

    await name.click();
    await expect(planned).toHaveCount(1);
    await expect(card).toHaveCount(0);
  });
});
