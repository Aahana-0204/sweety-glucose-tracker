const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const { today } = require('../server/src/utils/dates');
test('demo walkthrough captures the actual application on desktop and mobile', async ({
  page,
}) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 500)
      failures.push(`${response.status()} ${response.url()}`);
  });
  fs.mkdirSync('screenshots', { recursive: true });
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Welcome back' }),
  ).toBeVisible();
  await page.screenshot({ path: 'screenshots/01-login.png', fullPage: true });
  await page.getByRole('link', { name: 'Create an account' }).click();
  await expect(
    page.getByRole('heading', { name: 'Start your journey' }),
  ).toBeVisible();
  await page.screenshot({
    path: 'screenshots/02-registration.png',
    fullPage: true,
  });
  await page.getByRole('link', { name: 'Log in' }).click();
  await page.getByLabel('Email address').fill('demo@sweety.local');
  await page.getByLabel('Password', { exact: true }).fill('SweetyDemo123!');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: /Hello, Alex/ }),
  ).toBeVisible();
  await expect(page.getByText('2 of 4')).toBeVisible();
  await expect(
    page.getByRole('button', { name: /Edit chart reading:/ }).first(),
  ).toBeVisible();
  await page.screenshot({
    path: 'screenshots/03-dashboard.png',
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Add reading', exact: true })
    .first()
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByLabel('Time slot').selectOption('after_lunch');
  await page.getByLabel('Glucose value', { exact: true }).fill('124');
  await page.screenshot({
    path: 'screenshots/04-add-reading.png',
    fullPage: true,
  });
  await page.getByLabel('Glucose value', { exact: true }).fill('');
  await page.getByRole('button', { name: 'Save reading' }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'Please enter a glucose value.',
  );
  await page.screenshot({
    path: 'screenshots/09-validation.png',
    fullPage: true,
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('link', { name: 'Readings', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Reading history' }),
  ).toBeVisible();
  await expect(page.getByText(/readings · Page 1/)).toBeVisible();
  await page.screenshot({
    path: 'screenshots/05-readings.png',
    fullPage: true,
  });
  const firstDate = await page
    .locator('tbody tr')
    .first()
    .locator('td')
    .first()
    .innerText();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/Page 2 of/)).toBeVisible();
  expect(
    await page.locator('tbody tr').first().locator('td').first().innerText(),
  ).not.toBe(firstDate);
  await page.getByRole('link', { name: 'Reports', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Daily slot breakdown' }),
  ).toBeVisible();
  await page.screenshot({
    path: 'screenshots/06-daily-report.png',
    fullPage: true,
  });
  await page.getByRole('tab', { name: 'Month to date' }).click();
  await expect(
    page.getByText('First of the month through your selected date'),
  ).toBeVisible();
  await page.screenshot({
    path: 'screenshots/07-month-to-date-report.png',
    fullPage: true,
  });
  await page.getByRole('tab', { name: 'Previous month' }).click();
  await expect(page.getByText('Entire previous calendar month')).toBeVisible();
  await page.screenshot({
    path: 'screenshots/08-monthly-report.png',
    fullPage: true,
  });
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click();
  await page.reload();
  await expect(page.getByText('2 of 4')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const glucoseBox = await page.locator('.slot-value').first().boundingBox();
  expect(glucoseBox.y + glucoseBox.height).toBeLessThanOrEqual(777);
  await page.screenshot({
    path: 'screenshots/10-mobile-view.png',
    fullPage: false,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('link', { name: 'Readings', exact: true }).click();
  await expect(page.locator('tbody tr')).toHaveCount(10);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('link', { name: 'Reports', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Glucose trend' }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('button', { name: 'Add reading', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Log out of Sweety' }).click();
  await expect(
    page.getByRole('heading', { name: 'Welcome back' }),
  ).toBeVisible();
  expect(failures).toEqual([]);
});

test('new user registers, creates four slots, edits, reports, deletes and logs out', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const email = `browser-${Date.now()}@example.com`;
  await page.goto('/register');
  await page.getByLabel('Full name').fill('Browser Example');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('BrowserTest123!');
  await page.getByLabel('Confirm password').fill('BrowserTest123!');
  await page
    .getByRole('button', { name: 'Create account', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: /Hello, Browser/ }),
  ).toBeVisible();
  await expect(page.getByText('0 of 4')).toBeVisible();
  const slots = [
    'morning_fasting',
    'after_breakfast',
    'after_lunch',
    'after_dinner',
  ];
  for (const [index, slot] of slots.entries()) {
    await page
      .getByRole('button', { name: 'Add reading', exact: true })
      .first()
      .click();
    await page.getByLabel('Date', { exact: true }).fill('2024-06-15');
    await page.getByLabel('Time slot').selectOption(slot);
    await page
      .getByLabel('Glucose value', { exact: true })
      .fill(String(100 + index * 20));
    await page.getByRole('button', { name: 'Save reading' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(
      page
        .getByRole('status')
        .filter({ hasText: 'Reading added successfully.' }),
    ).toBeVisible();
  }
  await page.getByRole('link', { name: 'Reports', exact: true }).click();
  await page.getByLabel('Reference date').fill('2024-06-15');
  await expect(page.locator('.stat-value').nth(0)).toContainText('160');
  await expect(page.locator('.stat-value').nth(1)).toContainText('100');
  await expect(page.locator('.stat-value').nth(2)).toContainText('130.0');
  await expect(page.locator('.stat-value').nth(3)).toContainText('4');
  await page.getByRole('link', { name: 'Readings', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Edit Morning (fasting) on 2024-06-15',
      exact: true,
    })
    .click();
  await page.getByLabel('Glucose value', { exact: true }).fill('105');
  await page.getByRole('button', { name: 'Save reading' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('tbody tr').first()).toContainText('105');
  await page
    .getByRole('button', {
      name: 'Delete Morning (fasting) on 2024-06-15',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: 'Keep reading' }).click();
  await expect(page.locator('tbody tr')).toHaveCount(4);
  await page
    .getByRole('button', {
      name: 'Delete Morning (fasting) on 2024-06-15',
      exact: true,
    })
    .click();
  await page
    .getByRole('button', { name: 'Delete reading', exact: true })
    .click();
  await expect(page.locator('tbody tr')).toHaveCount(3);
  await page.getByRole('link', { name: 'Reports', exact: true }).click();
  await page.getByLabel('Reference date').fill('2024-01-01');
  await expect(
    page.getByText('No glucose readings recorded for this period yet.').first(),
  ).toBeVisible();
  await expect(page.locator('.stat-value').nth(0)).toContainText('—');
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Welcome back' }),
  ).toBeVisible();
  await page.goto('/readings');
  await expect(page).toHaveURL(/\/login$/);
  expect(errors).toEqual([]);
  expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
