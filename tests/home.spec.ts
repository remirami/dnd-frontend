import { test, expect } from '@playwright/test';

test.describe('App Home & Navigation', () => {
  test('home page renders header and pillars', async ({ page }) => {
    await page.goto('/');
    
    // Check page title / header
    await expect(page).toHaveTitle(/5E Portal/i);
    
    // Check main navigation links exist
    const charactersLink = page.locator('a[href="/characters"]');
    await expect(charactersLink).toBeVisible();
  });

  test('login page loads properly', async ({ page }) => {
    await page.goto('/login');
    
    // Expect login inputs
    const usernameInput = page.locator('input[type="text"], input[name="username"], input[name="email"], input[id="username"]');
    await expect(usernameInput.first()).toBeVisible();
    
    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toBeVisible();
  });

  test('bestiary page loads and has search input', async ({ page }) => {
    await page.goto('/bestiary');
    
    // Expect search or filter element to be present
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"], input[type="text"]');
    await expect(searchInput.first()).toBeVisible();
  });

  test('changelog page displays version info', async ({ page }) => {
    await page.goto('/changelog');
    
    // Expect changelog content to be rendered
    await expect(page.locator('body')).toContainText(/Version|Changelog|Update/i);
  });
});

