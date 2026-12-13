import { expect, test, type Page } from '@playwright/test';

async function clickAllInOrder(page: Page, size: number) {
  for (let n = 1; n <= size * size; n++) {
    await page.getByRole('button', { name: `数字 ${n}` }).click();
  }
}

test('首页 → 训练 → 完成后进入结果页', async ({ page }) => {
  await page.goto('/');
  await page.goto('/train?size=3');
  await clickAllInOrder(page, 3);
  await expect(page).toHaveURL(/\/result\//);
});

test('暂停时数字隐藏且点击无效，继续后恢复', async ({ page }) => {
  await page.goto('/train?size=3');
  await page.getByRole('button', { name: '数字 1' }).click();
  await page.getByRole('button', { name: '暂停' }).click();
  await expect(page.getByText('已暂停')).toBeVisible();
  await expect(page.getByRole('button', { name: '数字 2' })).toBeDisabled();
  await page.getByRole('button', { name: '继续' }).click();
  await expect(page.getByRole('button', { name: '数字 2' })).toBeEnabled();
});

test('错误点击计入错误数', async ({ page }) => {
  await page.goto('/train?size=3');
  await page.getByRole('button', { name: '数字 1' }).click();
  await page.getByRole('button', { name: '数字 9' }).click();
  await expect(page.getByText('错误 1')).toBeVisible();
});

test('记录刷新后仍保留在历史页', async ({ page }) => {
  await page.goto('/train?size=3');
  await clickAllInOrder(page, 3);
  await expect(page).toHaveURL(/\/result\//);
  await page.reload();
  await page.goto('/history');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: '3' }).first()).toBeVisible();
});

test('隐藏标签页自动暂停', async ({ page }) => {
  await page.goto('/train?size=3');
  await page.getByRole('button', { name: '数字 1' }).click();
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByText('已暂停')).toBeVisible();
});
