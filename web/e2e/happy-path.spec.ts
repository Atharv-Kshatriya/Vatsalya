import { test, expect } from '@playwright/test';

test.describe('VATSALYA Happy Path & Homepage Quality Gates', () => {
  test('homepage renders hero, 5 role cards, closing band, and safety strip correctly', async ({ page }) => {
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

    // 3. Verify Buttons
    await expect(page.locator('a[aria-label="Get started: apply as a volunteer"]').first()).toBeVisible();
    await expect(page.locator('text=Learn More').first()).toBeVisible();

    // 4. Verify Role Cards Container with exactly 5 cards
    const roleCards = page.locator('#roles a');
    await expect(roleCards).toHaveCount(5);
    await expect(roleCards.nth(0)).toContainText('For Volunteers');
    await expect(roleCards.nth(1)).toContainText('For Coordinators');
    await expect(roleCards.nth(2)).toContainText('For NGOs & Partners');
    await expect(roleCards.nth(2)).toContainText('Planned');
    await expect(roleCards.nth(3)).toContainText('For District & Taluka Admins');
    await expect(roleCards.nth(3)).toContainText('Planned');
    await expect(roleCards.nth(4)).toContainText('For System Admins');

    // 5. Verify Closing Band Text
    await expect(page.locator('text=Together for')).toBeVisible();
    await expect(page.locator('text=a more inclusive tomorrow')).toBeVisible();
    await expect(page.locator('text=VATSALYA | Education • Health • Safety • Opportunity')).toBeVisible();

    // 6. Verify Banned Strings are ABSENT
    const bodyText = await page.innerText('body');
    expect(bodyText).not.toContain('vulneralole');
    expect(bodyText).not.toContain('Active Hub');
    expect(bodyText).not.toContain('Core Loop');
    expect(bodyText).not.toContain('Verified Community Safety');
    expect(bodyText).not.toContain('Police:');
    expect(bodyText).not.toContain('hero-children');
    expect(bodyText).not.toContain('Homepageimg');
    expect(bodyText).not.toContain('charpai');

    // 7. Verify Navigation to For Volunteers
    await page.click('#roles a[aria-label*="For Volunteers"]');
    await expect(page).toHaveURL(/\/for-volunteers/);
    await expect(page.locator('h1')).toBeVisible();

    // 8. Verify District Page
    await page.goto('/district');
    await expect(page.locator('h1')).toContainText('District Child Welfare Telemetry');

    // 9. Verify Partners Page
    await page.goto('/partners');
    await expect(page.locator('h1')).toContainText('Collaborative Child Support');

    // 10. Verify About Page
    await page.goto('/about');
    await expect(page.locator('h1')).toContainText('About VATSALYA');

    // 11. Verify Features Page
    await page.goto('/features');
    await expect(page.locator('h1')).toContainText('Features Built for the Field');

    // 12. Verify Resources Page
    await page.goto('/resources');
    await expect(page.locator('h1')).toContainText('Field Resources & Guides');
  });
});
