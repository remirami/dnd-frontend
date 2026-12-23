import { test, expect, Page } from '@playwright/test';

/** A backend that refuses the old token, with the given answer to renewing it. */
async function openWithExpiredLogin(page: Page, renewalStatus: number) {
  let renewals = 0;
  await page.route('**/api/**', (route) =>
    route.request().headers().authorization === 'Bearer renewed'
      ? route.fulfill({ json: { count: 0, results: [] } })
      : route.fulfill({ status: 401, json: { detail: 'Token expired' } }));
  await page.route('**/backend-auth/token/refresh', (route) => {
    renewals++;
    return route.fulfill({ status: renewalStatus, json: renewalStatus === 200 ? { access: 'renewed' } : {} });
  });
  await page.goto('/login');
  await page.evaluate(() => {
    localStorage.setItem('token', 'expired');
    localStorage.setItem('user', JSON.stringify({ id: 1, username: 'tester', email: '' }));
  });
  const renewed = page.waitForResponse('**/backend-auth/token/refresh');
  await page.goto('/characters');
  await renewed;
  return () => renewals;
}

const token = (page: Page) => page.evaluate(() => localStorage.getItem('token'));

test.describe('Expired logins', () => {
  test('are renewed once without leaving the page', async ({ page }) => {
    const renewals = await openWithExpiredLogin(page, 200);
    await expect.poll(() => token(page)).toBe('renewed');
    await page.waitForLoadState('networkidle');
    expect(renewals()).toBe(1);
    await expect(page).toHaveURL(/characters$/);
  });

  test('end when the backend refuses to renew them', async ({ page }) => {
    await openWithExpiredLogin(page, 401);
    await expect(page).toHaveURL(/login$/);
    expect(await token(page)).toBeNull();
  });

  test('are kept while the backend is unavailable', async ({ page }) => {
    await openWithExpiredLogin(page, 503);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/characters$/);
    expect(await token(page)).toBe('expired');
  });
});
