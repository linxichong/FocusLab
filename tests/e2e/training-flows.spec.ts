import { expect, test } from '@playwright/test';

test('连续快速点击完成整局', async ({ page }) => {
  await page.goto('/train?size=3');
  for (let n = 1; n <= 9; n++) {
    await page.getByRole('button', { name: `数字 ${n}` }).dispatchEvent('pointerdown', { button: 0 });
  }
  await expect(page).toHaveURL(/\/result\//);
});

test('重新开始后目标回到 1', async ({ page }) => {
  await page.goto('/train?size=3');
  await page.getByRole('button', { name: '数字 1' }).click();
  await page.getByRole('button', { name: '数字 2' }).click();
  await expect(page.getByText('目标 3')).toBeVisible();
  await page.getByRole('button', { name: '重新开始' }).click();
  await expect(page.getByText('目标 1')).toBeVisible();
});

test('退出确认：取消留在训练页，确认返回首页', async ({ page }) => {
  await page.goto('/train?size=3');
  await page.getByRole('button', { name: '数字 1' }).click();

  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: '退出' }).click();
  await expect(page).toHaveURL(/\/train/);

  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: '退出' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('切后台自动暂停，返回后需手动继续', async ({ page }) => {
  await page.goto('/train?size=3');
  await page.getByRole('button', { name: '数字 1' }).click();
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByText('已暂停')).toBeVisible();

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByText('已暂停')).toBeVisible();

  await page.getByRole('button', { name: '继续' }).click();
  await expect(page.getByRole('button', { name: '数字 2' })).toBeEnabled();
});
