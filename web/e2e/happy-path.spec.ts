import { test, expect } from '@playwright/test';

test.describe('VATSALYA Happy Path & Homepage Quality Gates', () => {
  test('homepage renders hero, role cards, closing band, and safety strip correctly', async ({ page }) => {
    await page.goto('/');

    // 1. Verify Top Safety Strip
    const strip = page.locator('aside[aria-label="Child safety emergency hotline"]');
    await expect(strip).toBeVisible();
    await expect(strip).toContainText('Childline 1098');
    await expect(strip).toContainText('Emergency 112');

    // 2. Verify Single H1 and Display Headline
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText('Building Brighter Futures');
    await expect(h1).toContainText('for Every Child');

    // 3. Verify Offline True Statement
    await expect(page.locator('text=Teaching plans and logs work offline.')).toBeVisible();

    // 4. Verify Role Cards Container with exactly 4 cards
    const roleCards = page.locator('#role-cards ul li');
    await expect(roleCards).toHaveCount(4);
    await expect(roleCards.nth(0)).toContainText('For Volunteers');
    await expect(roleCards.nth(1)).toContainText('For Coordinators');
    await expect(roleCards.nth(2)).toContainText('For NGOs & Partners');
    await expect(roleCards.nth(2)).toContainText('Planned');
    await expect(roleCards.nth(3)).toContainText('For District & Taluka Admins');
    await expect(roleCards.nth(3)).toContainText('Planned');

    // 5. Verify Closing Band Text
    await expect(page.locator('text=Together for a more inclusive tomorrow')).toBeVisible();
    await expect(page.locator('text=VATSALYA | Education • Health • Safety • Opportunity')).toBeVisible();

    // 6. Verify Banned Strings are ABSENT
    const bodyText = await page.innerText('body');
    expect(bodyText).not.toContain('Active Hub');
    expect(bodyText).not.toContain('Core Loop');
    expect(bodyText).not.toContain('Verified Community Safety');
    expect(bodyText).not.toContain('100% Offline-First');
    expect(bodyText).not.toContain('Police:');

    // 7. Verify Navigation to For Volunteers
    await page.click('#role-cards a[aria-label*="For Volunteers"]');
    await expect(page).toHaveURL(/\/for-volunteers/);
    await expect(page.locator('h1')).toContainText('Teach Migrant Children');

    // 8. Verify Planned District Page
    await page.goto('/district');
    await expect(page.locator('h1')).toContainText('For District & Taluka Admins');
    await expect(page.locator('text=Planned Feature')).toBeVisible();
    await expect(page.locator('text=not available in the VATSALYA Lite release')).toBeVisible();

    // 9. Verify Planned Partners Page
    await page.goto('/partners');
    await expect(page.locator('h1')).toContainText('For NGOs & Partners');
    await expect(page.locator('text=Planned Feature')).toBeVisible();
    await expect(page.locator('text=not available in the VATSALYA Lite release')).toBeVisible();
  });
});
