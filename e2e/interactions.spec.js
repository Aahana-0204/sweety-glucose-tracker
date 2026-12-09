const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const { today } = require('../server/src/utils/dates');

test('journal date navigation, chart exploration, guided entry, filtering and CSV downloads work together', async ({
  page,
}) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 500)
      failures.push(`${response.status()} ${response.url()}`);
  });
  await page.goto('/login');
  await page.getByLabel('Email address').fill('demo@sweety.local');
  await page.getByLabel('Password', { exact: true }).fill('SweetyDemo123!');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByText('2 of 4')).toBeVisible();

  await page.getByRole('button', { name: 'Previous day', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Daily check-in', exact: true }),
  ).toBeVisible();
  const selected = await page
    .getByLabel('Dashboard date', { exact: true })
    .inputValue();
  expect(selected < today()).toBe(true);
  await expect(page.getByText('4 of 4')).toBeVisible();
  await page
    .getByRole('link', { name: 'Review daily report', exact: true })
    .click();
  await expect(page.getByLabel('Reference date', { exact: true })).toHaveValue(
    selected,
  );
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click();
  await expect(page.getByText('2 of 4')).toBeVisible();

  await page.getByRole('button', { name: '30 days', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '30 days', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByLabel('Chart slot filter', { exact: true })
    .selectOption('morning_fasting');
  await expect(page.locator('.chart-caption')).toContainText(
    'Morning (fasting)',
  );
  await page.getByRole('button', { name: 'Area chart', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Area chart', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  const point = page
    .getByRole('button', { name: /Edit chart reading:/ })
    .first();
  await expect(point).toBeVisible();
  await page.screenshot({
    path: 'screenshots/13-interactive-chart.png',
    fullPage: true,
  });
  await point.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Time slot', { exact: true })).toHaveValue(
    'morning_fasting',
  );
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();

  await page.keyboard.press('n');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Time slot', { exact: true })).toHaveValue(
    'after_lunch',
  );
  await expect(
    page.getByRole('option', {
      name: 'Morning (fasting) · recorded',
      exact: true,
    }),
  ).toBeDisabled();
  await page.getByLabel('Glucose value', { exact: true }).fill('124');
  await page
    .getByRole('button', { name: 'Increase glucose value', exact: true })
    .click();
  await expect(page.getByLabel('Glucose value', { exact: true })).toHaveValue(
    '125',
  );
  await expect(page.locator('.preview-value')).toContainText('125');
  await page.screenshot({
    path: 'screenshots/14-guided-reading.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();

  await page.getByRole('link', { name: 'Readings', exact: true }).click();
  await page
    .getByLabel('Filter by slot', { exact: true })
    .selectOption('after_lunch');
  await expect(page.locator('tbody tr')).toHaveCount(10);
  await expect(page.locator('tbody tr').first()).toContainText('After lunch');
  const sample = parseInt(
    await page.locator('tbody tr').first().locator('td').nth(2).innerText(),
    10,
  );
  await page
    .getByLabel('Find a glucose value', { exact: true })
    .fill(String(sample));
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('.filter-chip').last()).toHaveText(
    `${sample} mg/dL`,
  );
  await expect(page.locator('tbody tr').first()).toContainText(`${sample}`);
  const rows = await page.locator('tbody tr').all();
  for (const row of rows) {
    await expect(row.locator('td').nth(1)).toContainText('After lunch');
    await expect(row.locator('td').nth(2).locator('strong')).toHaveText(
      String(sample),
    );
  }
  const historyDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export page', exact: true }).click();
  const history = await historyDownload;
  expect(history.suggestedFilename()).toBe('sweety-readings-page-1.csv');
  expect(await fs.readFile(await history.path(), 'utf8')).toContain(
    'After lunch',
  );

  await page.getByRole('link', { name: 'Reports', exact: true }).click();
  await expect(page.locator('.stat-value').nth(3)).toContainText('2');
  const reportDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV', exact: true }).click();
  const report = await reportDownload;
  expect(report.suggestedFilename()).toBe(`sweety-daily-${today()}.csv`);
  const csv = await fs.readFile(await report.path(), 'utf8');
  expect(csv).toContain('Morning (fasting)');
  expect(csv).toContain('After breakfast');
  expect(csv.trim().split('\r\n')).toHaveLength(3);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('link', { name: 'Readings', exact: true }).click();
  await expect(page.locator('tbody tr')).toHaveCount(10);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(failures).toEqual([]);
});
