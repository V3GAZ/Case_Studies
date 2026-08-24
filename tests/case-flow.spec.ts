import { expect, test } from '@playwright/test';

test('vollständiger M.I.U.-Fallaktenablauf', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByTestId('case-stage')).toBeVisible();
  const ikea = page.getByTestId('case-ikea-active');
  await expect(ikea).toBeVisible();

  const beforeHover = await ikea.evaluate(element => getComputedStyle(element).transform);
  await ikea.hover();
  await page.waitForTimeout(350);
  const afterHover = await ikea.evaluate(element => getComputedStyle(element).transform);
  expect(afterHover).not.toBe(beforeHover);

  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('case-case-02-active')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('case-ikea-active')).toBeVisible();

  await page.getByTestId('case-ikea-active').click();
  await page.waitForTimeout(2_000);
  await expect(page.getByTestId('open-case')).toBeVisible();
  await expect(page.getByTestId('catalog-preview')).toBeVisible();

  await page.getByTestId('catalog-preview').click();
  await page.waitForTimeout(2_000);
  await expect(page.getByTestId('catalog-reader')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('open-case')).toBeVisible();

  await page.getByRole('button', { name: /FALLAKTE SCHLIESSEN/ }).click();
  await expect(page.getByTestId('case-stage')).toBeVisible();
  await page.getByLabel('Menü öffnen').click();
  await expect(page.getByText('M.I.U. / BEREICHE', { exact: true }).locator('..')).toHaveAttribute('aria-hidden', 'false');
  await page.getByLabel('Menü schließen').click();
  await expect(page.getByText('M.I.U. / BEREICHE', { exact: true }).locator('..')).toHaveAttribute('aria-hidden', 'true');
  expect(errors).toEqual([]);
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1728, height: 1117 },
  { width: 1920, height: 1080 },
]) {
  test(`Stage bleibt erreichbar bei ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const result = await page.getByTestId('case-ikea-active').evaluate(element => {
      const rect = element.getBoundingClientRect();
      return {
        contained: rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight,
        noOverflow: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    expect(result).toEqual({ contained: true, noOverflow: true });
  });
}
