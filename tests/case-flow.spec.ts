import { expect, test } from '@playwright/test';

test('vollständiger M.I.U.-Vault-Ablauf', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByTestId('case-stage')).toBeVisible();
  await page.getByLabel('Menü öffnen').click();
  await page.getByRole('button', { name: /02 Pinnwand/ }).click();
  await expect(page.getByTestId('board-view')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('case-stage')).toBeVisible();

  await page.getByLabel('Menü öffnen').click();
  await page.getByRole('button', { name: /03 Archiv Vault/ }).click();
  await expect(page.getByTestId('vault-view')).toBeVisible();
  await page.getByLabel('Archiv Vault Codepanel öffnen').click();
  await expect(page.getByTestId('vault-code-view')).toBeVisible();
  await page.getByLabel('Codeziffer 1').fill('1');
  await expect(page.getByLabel('Code bestätigen')).toBeDisabled();
  for (let index = 0; index < 8; index += 1) await page.getByLabel(`Codeziffer ${index + 1}`).fill(String(index + 1));
  await page.getByLabel('Code bestätigen').click();
  await expect(page.getByText('ZUGRIFF VERWEIGERT', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('vault-view')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('case-stage')).toBeVisible();

  await page.getByTestId('case-ikea-active').click();
  await page.waitForTimeout(2_000);
  await expect(page.getByTestId('open-case')).toBeVisible();
  await expect(page.getByTestId('catalog-preview')).toBeVisible();

  await page.getByTestId('catalog-preview').click();
  await page.waitForTimeout(2_000);
  await expect(page.getByTestId('catalog-reader')).toBeVisible();
  await page.getByLabel('Vergrößern').click();
  await expect(page.locator('.reader-tools output')).toHaveText('115%');
  await page.getByRole('button', { name: 'BREITE' }).click();
  await expect(page.locator('.page-spread')).toHaveClass(/fit-width/);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('open-case')).toBeVisible();
  await page.keyboard.press('Escape');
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
