const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const { today } = require('../server/src/utils/dates');

if (process.env.SWEETY_CHECK_URL)
  test.use({ baseURL: process.env.SWEETY_CHECK_URL });

test('every journal view follows personal saved data, including cross-tab changes and deletions', async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const date = today();
  const prior = new Date(`${date}T00:00:00Z`);
  prior.setUTCDate(prior.getUTCDate() - 1);
  const yesterday = prior.toISOString().slice(0, 10);
  const email = `dynamic-audit-${Date.now()}@example.com`;
  const password = 'DynamicAudit123!';
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.goto('/login');
  await expect(page.locator('.mini-bars')).toHaveCount(0);
  await expect(page.getByText('Your journal starts empty.')).toBeVisible();
  await page.getByLabel('Email address').fill('demo@sweety.local');
  await page.getByLabel('Password', { exact: true }).fill('SweetyDemo123!');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(
    page.getByLabel('Shared demo account', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Create my own journal', exact: true })
    .click();
  await expect(page).toHaveURL(/\/register$/);
  await page.getByLabel('Full name').fill('Dynamic Audit');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm password').fill(password);
  await page
    .getByRole('button', { name: 'Create account', exact: true })
    .click();
  await expect(page.getByText('0 of 4', { exact: true })).toBeVisible();
  await expect(page.locator('.demo-notice')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Inspect highest reading', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: /Edit chart reading:/ }),
  ).toHaveCount(0);

  await page
    .getByRole('button', { name: 'Record next slot', exact: true })
    .click();
  await page.getByLabel('Glucose value', { exact: true }).fill('117');
  await page.getByRole('button', { name: 'Save reading', exact: true }).click();
  await expect(page.getByText('1 of 4', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Inspect average reading', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toContainText(
    '117 ÷ 1 recorded readings = 117.0 mg/dL',
  );
  await expect(page.getByRole('dialog').locator('tbody tr')).toHaveCount(1);
  await page
    .getByRole('dialog')
    .getByRole('button', {
      name: `Edit Morning (fasting) on ${date}`,
      exact: true,
    })
    .click();
  await expect(page.getByRole('dialog')).toContainText('Edit reading');
  await page.getByLabel('Glucose value', { exact: true }).fill('118');
  await page.getByRole('button', { name: 'Save reading', exact: true }).click();
  await expect(page.locator('.slot-value').first()).toContainText('118');

  const other = await context.newPage();
  await other.goto('/');
  await expect(other.getByText('1 of 4', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Record next slot', exact: true })
    .click();
  await page.getByLabel('Glucose value', { exact: true }).fill('162');
  await page.getByRole('button', { name: 'Save reading', exact: true }).click();
  await expect(page.getByText('2 of 4', { exact: true })).toBeVisible();
  await expect(other.getByText('2 of 4', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '30 days', exact: true }).click();
  const refreshed = page.waitForResponse(
    (response) =>
      response.url().includes('/api/reports/daily') && response.ok(),
  );
  await page
    .getByRole('button', { name: 'Refresh journal', exact: true })
    .click();
  await refreshed;
  await expect(
    page.getByRole('button', { name: '30 days', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.sync-status')).toContainText('Updated');
  await page.screenshot({
    path: 'screenshots/15-personal-journal.png',
    fullPage: true,
  });

  for (const [name, expectedRows] of [
    ['highest', 1],
    ['lowest', 1],
    ['average', 2],
    ['total', 2],
  ]) {
    await page
      .getByRole('button', {
        name: `Inspect ${name} ${name === 'total' ? 'readings' : 'reading'}`,
        exact: true,
      })
      .click();
    await expect(page.getByRole('dialog').locator('tbody tr')).toHaveCount(
      expectedRows,
    );
    if (name === 'average') {
      await expect(page.getByRole('dialog')).toContainText(
        '280 ÷ 2 recorded readings = 140.0 mg/dL',
      );
      expect(
        await page
          .getByRole('dialog')
          .locator('.table-scroll')
          .evaluate((element) => element.scrollWidth <= element.clientWidth),
      ).toBe(true);
      await page.screenshot({ path: 'screenshots/16-average-calculation.png' });
    }
    await page
      .getByRole('button', { name: 'Close details', exact: true })
      .click();
  }

  await page.getByRole('link', { name: 'Reports', exact: true }).click();
  await expect(page.locator('.stat-value').nth(2)).toContainText('140.0');
  await page.getByRole('button', { name: 'Yesterday', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Inspect total readings', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Record a reading', exact: true })
    .first()
    .click();
  await expect(page.getByLabel('Date', { exact: true })).toHaveValue(yesterday);
  await page.getByLabel('Glucose value', { exact: true }).fill('91');
  await page.getByRole('button', { name: 'Save reading', exact: true }).click();
  await expect(page.locator('.stat-value').nth(2)).toContainText('91.0');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV', exact: true }).click();
  const download = await downloading;
  const csv = await fs.readFile(await download.path(), 'utf8');
  expect(csv).toContain(`"${yesterday}","Morning (fasting)","91"`);
  await page.getByRole('tab', { name: 'Previous month', exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole('tab', { name: 'Previous month', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByLabel('Reference date', { exact: true })).toHaveValue(
    yesterday,
  );

  await page.getByRole('link', { name: 'Readings', exact: true }).click();
  await expect(page.locator('tbody tr')).toHaveCount(3);
  for (const slot of ['Morning (fasting)', 'After breakfast']) {
    await page
      .getByRole('button', { name: `Delete ${slot} on ${date}`, exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Delete reading', exact: true })
      .click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  }
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(other.getByText('0 of 4', { exact: true })).toBeVisible();
  await expect(other.locator('.slot-value').first()).not.toContainText('118');
  await expect(
    other.getByRole('button', { name: 'Inspect highest reading', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('link', { name: 'Sweety home', exact: true })
    .first()
    .click();
  await page.getByRole('button', { name: 'Previous day', exact: true }).click();
  await expect(page.getByText('1 of 4', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Dashboard date', { exact: true })).toHaveValue(
    yesterday,
  );
  await expect(page.locator('.slot-value').first()).toContainText('91');
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await expect(
    other.getByRole('heading', { name: 'Welcome back', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByText('0 of 4', { exact: true })).toBeVisible();
  await expect(page.locator('.demo-notice')).toHaveCount(0);
  await expect(other.getByText('0 of 4', { exact: true })).toBeVisible();
  await other.close();
  expect(errors).toEqual([]);
});
