import { test, expect } from '@playwright/test';

test.describe('Health Management & Rest Engine', () => {
  const mockHero = {
    id: 1,
    name: 'Theron the Stalwart',
    level: 2,
    character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
    race: { id: 1, name: 'human', name_display: 'Human (2024)' },
    ruleset_version: '2024',
    experience_points: 300,
    stats: {
      strength: 16,
      dexterity: 12,
      constitution: 14,
      intelligence: 10,
      wisdom: 12,
      charisma: 8,
      hit_points: 15, // Damaged: 15 / 20 HP
      max_hit_points: 20,
      temporary_hit_points: 0,
      armor_class: 16,
      speed: 30,
      exhaustion_level: 0,
      hit_dice_total: '2d10',
      hit_dice_current: '2d10'
    },
    class_levels: [
      {
        class_id: 1,
        class_name: 'fighter',
        character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
        level: 2,
        subclass: null
      }
    ]
  };

  test.beforeEach(async ({ page }) => {
    // Authenticate user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock-e2e-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 1,
        username: 'hero',
        email: 'hero@example.com'
      }));
    });

    // Mock Character Detail
    await page.route('**/api/characters/1/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockHero)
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

    // Mock HP Update (damage / heal)
    await page.route('**/api/characters/1/update_hp/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Hit points updated successfully',
          current_hp: 10
        })
      });
    });

    // Mock Short Rest
    await page.route('**/api/characters/1/short_rest/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Short rest completed. HP healed.',
          healed: 8,
          current_hp: 20
        })
      });
    });

    // Mock Long Rest
    await page.route('**/api/characters/1/long_rest/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Long rest completed! HP, Hit Dice, Spell Slots restored, and 1 Exhaustion level removed.'
        })
      });
    });
  });

  test('opens HP Management dialog and allows applying damage or healing', async ({ page }) => {
    await page.goto('/characters/1');

    // Click on the Hit Points card to open HP manager
    const hpTrigger = page.getByText('Hit Points', { exact: true }).first();
    await expect(hpTrigger).toBeVisible();
    await hpTrigger.click();

    // Verify dialog opens
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('text=Manage Hit Points')).toBeVisible();

    // Verify action tabs
    await expect(dialog.locator('[role="tab"]').filter({ hasText: /^Damage$/i })).toBeVisible();
    await expect(dialog.locator('[role="tab"]').filter({ hasText: /^Heal$/i })).toBeVisible();
    await expect(dialog.locator('[role="tab"]').filter({ hasText: /^Temp$/i })).toBeVisible();

    // Switch to Damage tab
    await dialog.locator('[role="tab"]').filter({ hasText: /^Damage$/i }).click();

    // Fill amount and click Apply Damage
    const amountInput = dialog.locator('input[type="number"]');
    await amountInput.fill('5');

    const applyBtn = dialog.locator('button').filter({ hasText: /Apply Damage/i }).first();
    await expect(applyBtn).toBeVisible();
    await applyBtn.click();

    // Success response should be displayed
    await expect(dialog.locator('text=Hit points updated successfully')).toBeVisible();
  });

  test('opens Short Rest dialog displaying available hit dice', async ({ page }) => {
    await page.goto('/characters/1');

    // Find and click Short Rest button
    const shortRestBtn = page.locator('button').filter({ hasText: /Short Rest/i }).first();
    await expect(shortRestBtn).toBeVisible();
    await shortRestBtn.click();

    // Verify dialog opens
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /Take a Short Rest/i })).toBeVisible();

    // Verify Hit Dice pool is visible
    await expect(dialog.getByText(/Available Hit Dice:/i)).toBeVisible();
  });

  test('long rest action confirms and triggers full restoration', async ({ page }) => {
    await page.goto('/characters/1');

    // Auto-accept the window.confirm prompt
    page.on('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Take a Long Rest?');
      await dialog.accept();
    });

    // Click Long Rest button
    const longRestBtn = page.locator('button').filter({ hasText: /Long Rest/i }).first();
    await expect(longRestBtn).toBeVisible();
    await longRestBtn.click();

    // Verify success toast appears
    await expect(page.locator('text=Long rest completed').first()).toBeVisible();
  });
});

