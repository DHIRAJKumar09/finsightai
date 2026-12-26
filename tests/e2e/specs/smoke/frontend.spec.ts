import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/home.page';

test.describe('Frontend Smoke Tests @smoke', () => {

  test('Verify application loads successfully', async ({ page }) => {
    const homePage = new HomePage(page);

    const response = await homePage.navigate();

    expect(response?.status()).toBe(200);

    await expect(homePage.applicationRoot).toBeVisible();

    await expect(homePage.applicationRoot).not.toBeEmpty();
  });

});
