const { test, expect } = require('@playwright/test');

if (process.env.SWEETY_CHECK_URL)
  test.use({ baseURL: process.env.SWEETY_CHECK_URL });

test('account settings save real profile and password changes without losing readings', async ({
  page,
  browser,
}) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const marker = Date.now();
  const originalEmail = `account-${marker}@example.com`;
  const updatedEmail = `updated-account-${marker}@example.com`;
  const originalPassword = 'AccountBrowser123!';
  const updatedPassword = 'UpdatedAccount456!';
  await page.goto('/register');
  await page.getByLabel('Full name', { exact: true }).fill('Account Browser');
  await page.getByLabel('Email address', { exact: true }).fill(originalEmail);
  await page.getByLabel('Password', { exact: true }).fill(originalPassword);
  await page
    .getByLabel('Confirm password', { exact: true })
    .fill(originalPassword);
  await page
    .getByRole('button', { name: 'Create account', exact: true })
    .click();
  await expect(page.getByText('0 of 4', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Record next slot', exact: true })
    .click();
  await page.getByLabel('Glucose value', { exact: true }).fill('123');
  await page.getByRole('button', { name: 'Save reading', exact: true }).click();
  await expect(page.getByText('1 of 4', { exact: true })).toBeVisible();
  const origin = new URL(page.url()).origin;
  const olderSession = await browser.newContext({ baseURL: origin });
  try {
    expect(
      (
        await olderSession.request.post('/api/auth/login', {
          headers: { Origin: origin },
          data: { email: originalEmail, password: originalPassword },
        })
      ).ok(),
    ).toBe(true);
    await page
      .getByRole('link', { name: 'Manage account', exact: true })
      .click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
      'Account Browser',
    );
    await page.getByLabel('Full name', { exact: true }).fill('Discard This');
    await page
      .getByRole('button', { name: 'Discard changes', exact: true })
      .click();
    await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
      'Account Browser',
    );
    await page.getByLabel('Full name', { exact: true }).fill('Updated Profile');
    await page.getByLabel('Email address', { exact: true }).fill(updatedEmail);
    await page
      .getByRole('button', { name: 'Save account changes', exact: true })
      .click();
    await expect(page.getByRole('alert')).toContainText(
      'Enter your current password',
    );
    await page
      .getByLabel('Current password', { exact: true })
      .fill('WrongPassword123!');
    await page
      .getByRole('button', { name: 'Save account changes', exact: true })
      .click();
    await expect(page.getByRole('alert')).toContainText(
      'Current password is incorrect.',
    );
    await page
      .getByLabel('Current password', { exact: true })
      .fill(originalPassword);
    await page
      .getByRole('button', { name: 'Save account changes', exact: true })
      .click();
    await expect(
      page
        .getByRole('status')
        .filter({ hasText: 'Account details saved successfully.' }),
    ).toBeVisible();
    await expect(page.locator('.profile-name strong')).toHaveText(
      'Updated Profile',
    );
    await expect(page.locator('.account-summary')).toContainText(updatedEmail);
    await expect(
      page.getByLabel('Current password', { exact: true }),
    ).toHaveValue('');
    await Promise.all([
      page.waitForEvent('load'),
      page
        .getByRole('button', { name: 'Refresh journal', exact: true })
        .click(),
    ]);
    await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
      'Updated Profile',
    );
    await expect(page.getByLabel('Email address', { exact: true })).toHaveValue(
      updatedEmail,
    );
    await expect(page.locator('.account-summary')).not.toContainText(
      'Not available',
    );
    await page.screenshot({
      path: 'screenshots/17-account-settings.png',
      fullPage: true,
    });
    expect((await olderSession.request.get('/api/auth/me')).ok()).toBe(true);

    await page
      .getByLabel('Current password', { exact: true })
      .fill(originalPassword);
    await page
      .getByLabel('New password (optional)', { exact: true })
      .fill(updatedPassword);
    await page
      .getByLabel('Confirm new password', { exact: true })
      .fill('Mismatch123!');
    await page
      .getByRole('button', { name: 'Save account changes', exact: true })
      .click();
    await expect(page.getByRole('alert')).toContainText(
      'New passwords do not match.',
    );
    await page
      .getByLabel('Confirm new password', { exact: true })
      .fill(updatedPassword);
    await page
      .getByRole('button', { name: 'Show passwords', exact: true })
      .click();
    await expect(
      page.getByLabel('New password (optional)', { exact: true }),
    ).toHaveAttribute('type', 'text');
    await page
      .getByRole('button', { name: 'Hide passwords', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Save account changes', exact: true })
      .click();
    await expect(
      page
        .getByRole('status')
        .filter({ hasText: 'Password changed and older sessions revoked.' }),
    ).toBeVisible();
    await expect(
      page.getByLabel('New password (optional)', { exact: true }),
    ).toHaveValue('');
    expect((await olderSession.request.get('/api/auth/me')).status()).toBe(401);
    await page.getByRole('link', { name: 'Dashboard', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: /Hello, Updated/ }),
    ).toBeVisible();
    await expect(page.locator('.slot-value').first()).toContainText('123');
    await page.getByRole('button', { name: 'Log out', exact: true }).click();
    await page.getByLabel('Email address', { exact: true }).fill(updatedEmail);
    await page.getByLabel('Password', { exact: true }).fill(originalPassword);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText(
      'Invalid email or password.',
    );
    await page.getByLabel('Password', { exact: true }).fill(updatedPassword);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByText('1 of 4', { exact: true })).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('link', { name: 'Account', exact: true }).click();
    await expect(page.getByLabel('Email address', { exact: true })).toHaveValue(
      updatedEmail,
    );
    await page.getByLabel('Full name', { exact: true }).fill('Mobile Profile');
    await page
      .getByLabel('Current password', { exact: true })
      .fill(updatedPassword);
    await page
      .getByRole('button', { name: 'Save account changes', exact: true })
      .click();
    await expect(
      page
        .getByRole('status')
        .filter({ hasText: 'Account details saved successfully.' }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
      'Mobile Profile',
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: 'screenshots/18-account-mobile.png',
      fullPage: false,
    });
    expect(errors).toEqual([]);
  } finally {
    await olderSession.close();
  }
});
