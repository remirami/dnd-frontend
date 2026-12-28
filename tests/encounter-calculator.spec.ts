import { test, expect } from '@playwright/test';

const hero = { id: 1, name: 'Valeros', level: 3, total_level: 5, character_class: { name: 'fighter' } };
const ogre = { enemy_id: 7, name: 'Ogre', count: 1, challenge_rating: '2', creature_type: 'giant', xp: 450, above_level: false, dangerous_spells: false };
const mage = { ...ogre, enemy_id: 8, name: 'Mage', challenge_rating: '6', xp: 2300, above_level: true, dangerous_spells: true };
const participant = { combat_session: 1, initiative: 0, current_hp: 20, max_hp: 20, armor_class: 12, is_active: true, conditions: [] };

test.describe('Encounter calculator', () => {
  let participants: object[];
  let suggestions: object[];
  let asked: Record<string, unknown>;

  test.beforeEach(async ({ page }) => {
    participants = [{ ...participant, id: 11, participant_type: 'character', name: hero.name, character: hero }];
    suggestions = [
      { style: 'boss', style_label: 'One boss', difficulty: 'moderate', total_xp: 2300, budget_used: 90, monsters: [mage] },
      { style: 'group', style_label: 'Small group', difficulty: 'moderate', total_xp: 900, budget_used: 80, monsters: [{ ...ogre, count: 2 }] },
    ];
    await page.addInitScript(() => localStorage.setItem('token', 'mock-e2e-token'));
    const session = () => ({ id: 1, status: 'preparing', current_round: 0, participants });
    await page.route('**/api/characters/**', (route) => route.fulfill({ json: { results: [hero] } }));
    await page.route('**/api/combat/sessions/1/', (route) => route.fulfill({ json: session() }));
    await page.route('**/api/combat/sessions/1/set_enemies/', (route) => {
      const { enemies } = route.request().postDataJSON();
      expect(enemies).toEqual([{ enemy_id: 7, count: 2 }]);
      participants = [participants[0], ...[1, 2].map((n) => (
        { ...participant, id: 20 + n, participant_type: 'enemy', name: `Ogre ${n}`, challenge_rating: '2' }))];
      return route.fulfill({ json: { session: session() } });
    });
    await page.route('**/api/encounters/suggest/', (route) => {
      asked = route.request().postDataJSON();
      return route.fulfill({ json: { budgets: { low: 500, moderate: 750, high: 1100 }, suggestions } });
    });
    await page.route('**/api/encounters/rate/', (route) => {
      expect(route.request().postDataJSON()).toEqual({ party: [5], challenge_ratings: ['2', '2'] });
      return route.fulfill({ json: {
        budgets: { low: 500, moderate: 750, high: 1100 }, total_xp: 900, difficulty: 'high', unrated: 0, above_level: [], many_monsters: false,
      } });
    });
    await page.goto('/combat/1/setup');
  });

  test('suggests fights for the picked heroes and puts one in the roster', async ({ page }) => {
    await page.getByLabel('Monster type').selectOption('giant');
    await page.getByRole('button', { name: 'Suggest fights' }).click();
    const fights = page.getByRole('list', { name: 'Suggested encounters' }).getByRole('listitem');
    await expect(fights).toHaveCount(2);
    // All class levels count, not only those of the first class
    expect(asked).toEqual({ party: [5], difficulty: 'moderate', style: '', creature_type: 'giant' });
    await expect(fights.first()).toContainText('Above your level');
    await expect(fights.first()).toContainText('Dangerous spells');
    await expect(fights.last()).not.toContainText('Dangerous spells');

    await fights.last().getByRole('button', { name: 'Add to fight' }).click();
    await expect(page.getByText('Ogre 2')).toBeVisible();
    await expect(page.getByRole('status', { name: 'Encounter difficulty' })).toContainText('Difficulty: High');
  });

  test('says so when nothing fits', async ({ page }) => {
    suggestions = [];
    await page.getByRole('button', { name: 'Suggest fights' }).click();
    await expect(page.getByText(/No official monsters fit/)).toBeVisible();
  });
});
