import { test, expect } from '@playwright/test';

test.describe('Login - Basic', () => {
  test('should fill in login credentials', async ({ page }) => {
    const testEmail = 'test@example.com';
    const testPassword = 'testpassword123';

    // Navigate to login page
    await page.goto('/login');
    // wait for page to complete load
    await page.waitForLoadState('networkidle');

    // Wait for form to be visible
    const form = page.locator('form');
    await expect(form).toBeVisible();



    // Fill in email field
    await page.locator('input[name="email"]').fill(testEmail);

    // Fill in password field
    await page.locator('input[name="password"]').fill(testPassword);

    // pause 5 seconds for demo purposes
    await page.waitForTimeout(5000);

    // Verify values were entered
    await expect(page.locator('input[name="email"]')).toHaveValue(testEmail);
    await expect(page.locator('input[name="password"]')).toHaveValue(testPassword);

    // NOTE: Intentionally does NOT submit the form
  });
});
