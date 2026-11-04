import { test, expect } from '@playwright/test';

test.describe('Level-Up & Multiclassing Wizard', () => {
  const mockCharacter = {
    id: 1,
    name: 'Grommash the Ironclad',
    level: 1,
    character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
    race: { id: 1, name: 'human', name_display: 'Human (2024)' },
    subclass: null,
    ruleset_version: '2024',
    stats: {
      strength: 16,
      dexterity: 12,
      constitution: 14,
      intelligence: 10, // Fails Wizard prereq
      wisdom: 10,
      charisma: 8,
      hit_points: 12,
      max_hit_points: 12,
      temporary_hit_points: 0,
      armor_class: 16,
      speed: 30
    },
    experience_points: 300,
    class_levels: [
      {
        class_id: 1,
        class_name: 'fighter',
        character_class: { id: 1, name: 'fighter', hit_dice: 'd10' },
        level: 1,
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
        username: 'adventurer',
        email: 'adventurer@example.com'
      }));
    });

    // Mock Character Detail
    await page.route('**/api/characters/1/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockCharacter)
      });
    });

    // Mock Classes
    await page.route('**/api/character-classes/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, name: 'fighter', name_display: 'Fighter', hit_dice: 'd10' },
          { id: 2, name: 'wizard', name_display: 'Wizard', hit_dice: 'd6' },
          { id: 3, name: 'barbarian', name_display: 'Barbarian', hit_dice: 'd12' }
        ])
      });
    });

    // Mock Multiclass Info with realistic 5e prerequisites
    await page.route('**/api/characters/1/multiclass_info/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          total_level: 1,
          current_classes: [
            { class_id: 1, class_name: 'Fighter', level: 1, subclass: null }
          ],
          available_classes: [
            {
              class_id: 2,
              class_name: 'Wizard',
              can_multiclass: false,
              reason: 'Requires INT 13',
              prerequisites: { intelligence: 13 }
            },
            {
              class_id: 3,
              class_name: 'Barbarian',
              can_multiclass: true,
              reason: null,
              prerequisites: { strength: 13 }
            }
          ],
          hit_dice: { d10: 1 },
          spellcasting: { ability: null, spell_slots: {} }
        })
      });
    });
  });

  test('opens Level-Up dialog and displays class progression with fixed and rolled HP options', async ({ page }) => {
    await page.goto('/characters/1');

    // Find and click Level Up button
    const levelUpBtn = page.locator('button').filter({ hasText: /Level Up/i });
    await expect(levelUpBtn.first()).toBeVisible();
    await levelUpBtn.first().click();

    // Verify dialog opens
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.filter({ hasText: /Level-Up Wizard/i })).toBeVisible();

    // Verify advancing existing class is shown
    await expect(dialog.locator('text=Advancing')).toBeVisible();
    await expect(dialog.getByText(/Level 1/i).first()).toBeVisible();

    // Verify HP choice cards exist
    await expect(dialog.locator('text=Fixed Average')).toBeVisible();
    await expect(dialog.locator('text=Roll Hit Die')).toBeVisible();
  });

  test('validates multiclass prerequisites and displays warning banner for ineligible class', async ({ page }) => {
    await page.goto('/characters/1');

    // Open Level Up
    const levelUpBtn = page.locator('button').filter({ hasText: /Level Up/i });
    await levelUpBtn.first().click();

    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();

    // Locate the multiclass dropdown
    const selectTrigger = dialog.locator('select');
    await expect(selectTrigger).toBeVisible();

    // Ineligible class (Wizard, requires INT 13)
    await selectTrigger.selectOption({ label: 'Wizard (Hit Die: d6) [⚠️ Ineligible: Requires INT 13]' });

    // Warning alert box should appear
    await expect(dialog.locator('text=Multiclass Prerequisite Not Met')).toBeVisible();
    await expect(dialog.getByText('Requires INT 13', { exact: true })).toBeVisible();

    // Continue button must be disabled
    const continueBtn = dialog.locator('button').filter({ hasText: /Continue to Milestones/i });
    await expect(continueBtn).toBeDisabled();
  });

  test('advancing eligible class enables proceeding to milestones', async ({ page }) => {
    await page.goto('/characters/1');

    // Open Level Up
    const levelUpBtn = page.locator('button').filter({ hasText: /Level Up/i });
    await levelUpBtn.first().click();

    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();

    // Select existing Fighter class card
    const fighterCard = dialog.locator('div').filter({ hasText: /Fighter/i }).filter({ hasText: /Advancing/i }).first();
    await fighterCard.click();

    // Select Fixed HP option
    const fixedHpCard = dialog.locator('div').filter({ hasText: /Fixed Average/i }).first();
    await fixedHpCard.click();

    // Continue to Milestones should be enabled
    const continueBtn = dialog.locator('button').filter({ hasText: /Continue to Milestones/i });
    await expect(continueBtn).toBeEnabled();
    await continueBtn.click();

    // Should transition to Step 2
    await expect(dialog.locator('button').filter({ hasText: /Back/i })).toBeVisible();
  });
});

