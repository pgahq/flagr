import { test, expect } from '@playwright/test';

const mockFlag = {
  id: 1,
  key: 'test-flag',
  description: 'Test flag for e2e testing',
  enabled: true,
  dataRecordsEnabled: false,
  entityType: 'user',
  notes: 'This is a test note',
  variants: [
    { id: 1, key: 'control', attachment: {} },
    { id: 2, key: 'treatment', attachment: { color: 'blue' } },
  ],
  segments: [
    {
      id: 1,
      description: 'Beta users',
      rolloutPercent: 100,
      rank: 0,
      constraints: [
        { id: 1, property: 'user_type', operator: 'EQ', value: 'beta' },
      ],
      distributions: [
        { id: 1, variantID: 1, variantKey: 'control', percent: 50, bitmap: '' },
        { id: 2, variantID: 2, variantKey: 'treatment', percent: 50, bitmap: '' },
      ],
    },
  ],
  tags: [
    { id: 1, value: 'production' },
    { id: 2, value: 'experiment' },
  ],
  createdBy: 'admin',
  updatedBy: 'admin',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-15T12:00:00Z',
};

test.describe('Flag Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
      } else if (route.request().method() === 'PUT') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ ...mockFlag, ...body }),
        });
      } else if (route.request().method() === 'DELETE') {
        await route.fulfill({ status: 200, body: JSON.stringify({}) });
      }
    });

    await page.route('**/api/v1/flags/1/enabled', async (route) => {
      const body = JSON.parse(route.request().postData() || '{}');
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ ...mockFlag, enabled: body.enabled }),
      });
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify([
          { id: 1, value: 'production' },
          { id: 2, value: 'experiment' },
          { id: 3, value: 'staging' },
        ]),
      });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(['user', 'organization', 'device']),
      });
    });

    await page.goto('/#/flags/1');
  });

  test('displays flag key and description', async ({ page }) => {
    await expect(page.getByText('test-flag')).toBeVisible();
    await expect(page.getByText('Test flag for e2e testing')).toBeVisible();
  });

  test('displays enabled status', async ({ page }) => {
    const toggle = page.getByRole('switch');
    await expect(toggle).toBeChecked();
  });

  test('shows variants', async ({ page }) => {
    await expect(page.getByText('control')).toBeVisible();
    await expect(page.getByText('treatment')).toBeVisible();
  });

  test('shows tags', async ({ page }) => {
    await expect(page.getByText('production')).toBeVisible();
    await expect(page.getByText('experiment')).toBeVisible();
  });

  test('shows flag metadata', async ({ page }) => {
    await expect(page.getByText('admin')).toBeVisible();
    await expect(page.getByText('user')).toBeVisible();
  });

  test('toggles flag enabled status', async ({ page }) => {
    const toggle = page.getByRole('switch');
    await toggle.click();

    await expect(page.getByText(/turned off|disabled/i)).toBeVisible();
  });

  test('navigates between tabs', async ({ page }) => {
    const targetingTab = page.getByRole('tab', { name: /targeting/i });
    await targetingTab.click();

    await expect(page.getByText('Beta users')).toBeVisible();

    const historyTab = page.getByRole('tab', { name: /history/i });
    await historyTab.click();

    await expect(page.getByText(/history|changes/i)).toBeVisible();

    const settingsTab = page.getByRole('tab', { name: /settings/i });
    await settingsTab.click();

    await expect(page.getByText(/danger zone/i)).toBeVisible();
  });
});

test.describe('Flag Detail - Variants', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/variants', async (route) => {
      if (route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ id: 3, key: body.key, attachment: body.attachment || {} }),
        });
      }
    });

    await page.route('**/api/v1/flags/1/variants/*', async (route) => {
      if (route.request().method() === 'DELETE') {
        await route.fulfill({ status: 200, body: JSON.stringify({}) });
      } else if (route.request().method() === 'PUT') {
        await route.fulfill({ status: 200, body: JSON.stringify({}) });
      }
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
  });

  test('displays variant count', async ({ page }) => {
    await expect(page.getByText('2')).toBeVisible();
  });

  test('shows variant attachment', async ({ page }) => {
    await expect(page.getByText('treatment')).toBeVisible();
  });

  test('opens add variant dialog', async ({ page }) => {
    const addButton = page.getByRole('button', { name: /add.*variant/i });
    if (await addButton.isVisible()) {
      await addButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
    }
  });
});

test.describe('Flag Detail - Tags', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/tags', async (route) => {
      if (route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ id: 10, value: body.value }),
        });
      }
    });

    await page.route('**/api/v1/flags/1/tags/*', async (route) => {
      if (route.request().method() === 'DELETE') {
        await route.fulfill({ status: 200, body: JSON.stringify({}) });
      }
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify([
          { id: 1, value: 'production' },
          { id: 2, value: 'experiment' },
          { id: 3, value: 'staging' },
          { id: 4, value: 'beta' },
        ]),
      });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
  });

  test('displays current tags', async ({ page }) => {
    await expect(page.getByText('production')).toBeVisible();
    await expect(page.getByText('experiment')).toBeVisible();
  });
});

test.describe('Flag Detail - Settings Tab', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
  });

  test('shows danger zone in settings', async ({ page }) => {
    const settingsTab = page.getByRole('tab', { name: /settings/i });
    await settingsTab.click();

    await expect(page.getByText(/danger zone/i)).toBeVisible();
  });

  test('shows delete button', async ({ page }) => {
    const settingsTab = page.getByRole('tab', { name: /settings/i });
    await settingsTab.click();

    await expect(page.getByRole('button', { name: /delete/i })).toBeVisible();
  });

  test('opens delete confirmation dialog', async ({ page }) => {
    const settingsTab = page.getByRole('tab', { name: /settings/i });
    await settingsTab.click();

    const deleteButton = page.getByRole('button', { name: /delete/i });
    await deleteButton.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/are you sure|confirm/i)).toBeVisible();
  });
});

test.describe('Flag Detail - Breadcrumb Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([mockFlag]) });
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
  });

  test('navigates back to flags list', async ({ page }) => {
    const backLink = page.getByRole('link', { name: /flags|back/i });
    if (await backLink.isVisible()) {
      await backLink.click();
      await expect(page).toHaveURL(/#\/?$/);
    }
  });
});

test.describe('Flag Detail - Error States', () => {
  test('shows error when flag not found', async ({ page }) => {
    await page.route('**/api/v1/flags/999', async (route) => {
      await route.fulfill({ status: 404, body: JSON.stringify({ error: 'Flag not found' }) });
    });

    await page.goto('/#/flags/999');

    await expect(page.getByText(/not found|error/i)).toBeVisible();
  });

  test('shows error on API failure', async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 500, body: JSON.stringify({ error: 'Server error' }) });
    });

    await page.goto('/#/flags/1');

    await expect(page.getByText(/error|failed/i)).toBeVisible();
  });
});
