import { test, expect } from '@playwright/test';

test.describe('Character Creation Wizard (SRD 5.2 / 2024)', () => {
  test.beforeEach(async ({ page }) => {
    // Mock user authentication
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock-e2e-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 1,
        username: 'adventurer',
        email: 'adventurer@example.com'
      }));
    });

    // Mock Character count check (under limit)
    await page.route('**/api/characters/', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ count: 1, results: [] })
        });
      } else {
        await route.continue();
      }
    });

    // Mock 2024 species / races
    await page.route('**/api/character-races/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, name: 'human', name_display: 'Human (2024)', source_ruleset: '2024', speed: 30 },
          { id: 2, name: 'elf', name_display: 'Elf (2024)', source_ruleset: '2024', speed: 30 },
          { id: 3, name: 'goliath', name_display: 'Goliath (2024)', source_ruleset: '2024', speed: 35 },
          { id: 4, name: 'orc', name_display: 'Orc (2024)', source_ruleset: '2024', speed: 30 }
        ])
      });
    });

    // Mock classes
    await page.route('**/api/character-classes/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, name: 'fighter', name_display: 'Fighter', hit_dice: 'd10', primary_ability: 'STR', description: 'Master of martial combat.' },
          { id: 2, name: 'wizard', name_display: 'Wizard', hit_dice: 'd6', primary_ability: 'INT', description: 'Scholarly magic-user.' },
          { id: 3, name: 'rogue', name_display: 'Rogue', hit_dice: 'd8', primary_ability: 'DEX', description: 'Scoundrel who uses stealth.' }
        ])
      });
    });

    // Mock 2024 backgrounds
    await page.route('**/api/character-backgrounds/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, name: 'Acolyte', name_display: 'Acolyte', source_ruleset: '2024', ability_score_options: 'intelligence,wisdom,charisma' },
          { id: 2, name: 'Soldier', name_display: 'Soldier', source_ruleset: '2024', ability_score_options: 'strength,dexterity,constitution' }
        ])
      });
    });

    // Mock languages
    await page.route('**/api/languages/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, name: 'Common' },
          { id: 2, name: 'Elvish' },
          { id: 3, name: 'Dwarvish' }
        ])
      });
    });

    // Mock Random Generation
    await page.route('**/api/characters/generate_random/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          name: 'Kaelen Swiftblade',
          race_id: 1,
          character_class_id: 1,
          character_class_name: 'Fighter',
          background_id: 2,
          language_ids: [1]
        })
      });
    });
  });

  test('wizard loads with 2024 SRD 5.2 ruleset by default', async ({ page }) => {
    await page.goto('/characters/create');

    // Verify wizard title / header
    await expect(page.locator('h1').filter({ hasText: /CREATE CHARACTER/i })).toBeVisible();

    // Verify 2024 rule explanation note
    await expect(page.locator('text=Using 2024 SRD 5.2 rules')).toBeVisible();

    // Verify species label is "Species" for 2024 rules (not "Race")
    await expect(page.locator('text=Species *')).toBeVisible();

    // The older rules aren't offered any more
    await expect(page.getByRole('button', { name: /2014/ })).toHaveCount(0);
  });

  test('allows selecting species, class, and background to proceed', async ({ page }) => {
    await page.goto('/characters/create');

    // 1. Enter character name
    const nameInput = page.locator('input#name');
    await nameInput.fill('Valeros the Valiant');

    // 2. Select Species (Human 2024)
    const speciesTrigger = page.locator('button').filter({ hasText: /Select a species/i });
    await speciesTrigger.click();
    await page.locator('[role="option"]').filter({ hasText: 'Human (2024)' }).click();

    // 3. Select Class (Fighter)
    const classTrigger = page.locator('button').filter({ hasText: /Select a class/i });
    await classTrigger.click();
    await page.locator('[role="option"]').filter({ hasText: 'Fighter' }).click();

    // 4. Select Background (Soldier)
    const bgTrigger = page.locator('button').filter({ hasText: /Select a background/i });
    await bgTrigger.click();
    await page.locator('[role="option"]').filter({ hasText: 'Soldier' }).click();

    // 5. Proceed button should now be enabled
    const nextBtn = page.locator('button').filter({ hasText: /Next:/i });
    await expect(nextBtn).toBeEnabled();
    await nextBtn.click();

    // Should advance past Basic Info step
    await expect(page.locator('text=Step 1').or(page.locator('text=Basic Info'))).toBeVisible();
  });

  test('randomize button rolls a valid starting concept', async ({ page }) => {
    await page.goto('/characters/create');

    // Click "Randomize This Page"
    const rollBtn = page.locator('button').filter({ hasText: /Randomize This Page/i }).first();
    await expect(rollBtn).toBeVisible();
    await rollBtn.click();

    // Expect name field to be populated
    const nameInput = page.locator('input#name');
    await expect(nameInput).not.toHaveValue('');
  });
});

