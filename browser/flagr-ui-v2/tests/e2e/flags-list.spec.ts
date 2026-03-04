import { test, expect } from '@playwright/test';

const mockFlags = [
  {
    id: 1,
    key: 'feature-alpha',
    description: 'Alpha feature for testing',
    enabled: true,
    tags: [{ id: 1, value: 'production' }],
    segments: [],
    variants: [],
    dataRecordsEnabled: false,
    entityType: '',
    notes: '',
    createdBy: 'admin',
    updatedBy: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T12:00:00Z',
  },
  {
    id: 2,
    key: 'feature-beta',
    description: 'Beta feature for staging',
    enabled: false,
    tags: [{ id: 2, value: 'staging' }],
    segments: [],
    variants: [],
    dataRecordsEnabled: false,
    entityType: '',
    notes: '',
    createdBy: 'developer',
    updatedBy: 'developer',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-10T08:00:00Z',
  },
  {
    id: 3,
    key: 'experiment-gamma',
    description: 'Gamma experiment',
    enabled: true,
    tags: [{ id: 3, value: 'experiment' }],
    segments: [],
    variants: [],
    dataRecordsEnabled: true,
    entityType: 'user',
    notes: '',
    createdBy: 'admin',
    updatedBy: 'admin',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-20T16:00:00Z',
  },
];

test.describe('Flags List Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      if (route.request().method() === 'GET') {
        const url = new URL(route.request().url());
        if (url.searchParams.get('deleted') === 'true') {
          await route.fulfill({ status: 200, body: JSON.stringify([]) });
        } else {
          await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
        }
      } else {
        await route.continue();
      }
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify([
          { id: 1, value: 'production' },
          { id: 2, value: 'staging' },
          { id: 3, value: 'experiment' },
        ]),
      });
    });

    await page.goto('/');
  });

  test('displays flags in table', async ({ page }) => {
    await expect(page.getByText('feature-alpha')).toBeVisible();
    await expect(page.getByText('feature-beta')).toBeVisible();
    await expect(page.getByText('experiment-gamma')).toBeVisible();
  });

  test('displays flag descriptions', async ({ page }) => {
    await expect(page.getByText('Alpha feature for testing')).toBeVisible();
    await expect(page.getByText('Beta feature for staging')).toBeVisible();
  });

  test('shows enabled/disabled status', async ({ page }) => {
    const alphaRow = page.locator('tr', { hasText: 'feature-alpha' });
    const betaRow = page.locator('tr', { hasText: 'feature-beta' });

    await expect(alphaRow.getByText('Enabled')).toBeVisible();
    await expect(betaRow.getByText('Disabled')).toBeVisible();
  });

  test('displays tags on flags', async ({ page }) => {
    await expect(page.getByText('production')).toBeVisible();
    await expect(page.getByText('staging')).toBeVisible();
  });

  test('filters flags by search', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill('alpha');

    await expect(page.getByText('feature-alpha')).toBeVisible();
    await expect(page.getByText('feature-beta')).not.toBeVisible();
    await expect(page.getByText('experiment-gamma')).not.toBeVisible();
  });

  test('filters flags by ID in search', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill('2');

    await expect(page.getByText('feature-beta')).toBeVisible();
  });

  test('filters flags by enabled status', async ({ page }) => {
    const statusFilter = page.getByRole('combobox').first();
    await statusFilter.click();

    await page.getByRole('option', { name: /enabled/i }).click();

    await expect(page.getByText('feature-alpha')).toBeVisible();
    await expect(page.getByText('experiment-gamma')).toBeVisible();
    await expect(page.getByText('feature-beta')).not.toBeVisible();
  });

  test('filters flags by disabled status', async ({ page }) => {
    const statusFilter = page.getByRole('combobox').first();
    await statusFilter.click();

    await page.getByRole('option', { name: /disabled/i }).click();

    await expect(page.getByText('feature-beta')).toBeVisible();
    await expect(page.getByText('feature-alpha')).not.toBeVisible();
  });

  test('clears search when clear button clicked', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill('alpha');

    await expect(page.getByText('feature-beta')).not.toBeVisible();

    const clearButton = page.locator('button').filter({ has: page.locator('svg') }).first();
    if (await clearButton.isVisible()) {
      await clearButton.click();
      await expect(page.getByText('feature-beta')).toBeVisible();
    }
  });

  test('opens create flag dialog', async ({ page }) => {
    const createButton = page.getByRole('button', { name: /create|new/i });
    await createButton.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/create.*flag/i)).toBeVisible();
  });

  test('creates new flag', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify({
            id: 4,
            key: 'new-flag',
            description: 'New test flag',
            enabled: false,
            tags: [],
            segments: [],
            variants: [],
            dataRecordsEnabled: false,
            entityType: '',
            notes: '',
            createdBy: 'admin',
            updatedBy: 'admin',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        });
      } else {
        await route.continue();
      }
    });

    const createButton = page.getByRole('button', { name: /create|new/i });
    await createButton.click();

    const descriptionInput = page.getByPlaceholder(/description/i);
    await descriptionInput.fill('New test flag');

    const submitButton = page.getByRole('button', { name: /create/i }).last();
    await submitButton.click();

    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5000 });
  });

  test('navigates to flag detail on row click', async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockFlags[0]),
      });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    const flagRow = page.getByText('feature-alpha');
    await flagRow.click();

    await expect(page).toHaveURL(/#\/flags\/1/);
  });

  test('shows stats summary', async ({ page }) => {
    await expect(page.getByText(/total/i)).toBeVisible();
    await expect(page.getByText('3')).toBeVisible();
  });

  test('sorts flags by clicking column header', async ({ page }) => {
    const idHeader = page.getByRole('columnheader', { name: /id/i });
    await idHeader.click();

    const rows = page.locator('tbody tr');
    const firstRowText = await rows.first().textContent();
    expect(firstRowText).toContain('1');
  });

  test('supports keyboard navigation', async ({ page }) => {
    await page.keyboard.press('j');

    const focusedRow = page.locator('tr.ring-2, tr[data-focused="true"]');
    await expect(focusedRow).toBeVisible();
  });
});

test.describe('Flags List - Bulk Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
      }
    });

    await page.goto('/');
  });

  test('selects single flag', async ({ page }) => {
    const checkbox = page.locator('input[type="checkbox"]').first();
    await checkbox.click();

    await expect(page.getByText(/1.*selected/i)).toBeVisible();
  });

  test('selects all flags', async ({ page }) => {
    const selectAllCheckbox = page.locator('thead input[type="checkbox"]');
    await selectAllCheckbox.click();

    await expect(page.getByText(/3.*selected/i)).toBeVisible();
  });
});

test.describe('Flags List - Empty State', () => {
  test('shows empty state when no flags', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/');

    await expect(page.getByText(/no flags|get started/i)).toBeVisible();
  });

  test('shows no results message when filter has no matches', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.goto('/');

    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill('nonexistentflagxyz');

    await expect(page.getByText(/no.*found|no results/i)).toBeVisible();
  });
});

test.describe('Flags List - Error Handling', () => {
  test('shows error state on API failure', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 500, body: JSON.stringify({ error: 'Server error' }) });
    });

    await page.goto('/');

    await expect(page.getByText(/error|failed/i)).toBeVisible();
  });
});
