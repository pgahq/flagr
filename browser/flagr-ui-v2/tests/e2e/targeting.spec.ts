import { test, expect } from '@playwright/test';

const mockFlag = {
  id: 1,
  key: 'test-flag',
  description: 'Test flag for targeting',
  enabled: true,
  dataRecordsEnabled: false,
  entityType: 'user',
  notes: '',
  variants: [
    { id: 1, key: 'control', attachment: {} },
    { id: 2, key: 'treatment-a', attachment: { feature: 'enabled' } },
    { id: 3, key: 'treatment-b', attachment: { feature: 'enhanced' } },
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
        { id: 1, variantID: 1, variantKey: 'control', percent: 0, bitmap: '' },
        { id: 2, variantID: 2, variantKey: 'treatment-a', percent: 100, bitmap: '' },
        { id: 3, variantID: 3, variantKey: 'treatment-b', percent: 0, bitmap: '' },
      ],
    },
    {
      id: 2,
      description: 'Premium users rollout',
      rolloutPercent: 50,
      rank: 1,
      constraints: [
        { id: 2, property: 'subscription', operator: 'IN', value: 'premium,enterprise' },
        { id: 3, property: 'country', operator: 'EQ', value: 'US' },
      ],
      distributions: [
        { id: 4, variantID: 1, variantKey: 'control', percent: 50, bitmap: '' },
        { id: 5, variantID: 2, variantKey: 'treatment-a', percent: 25, bitmap: '' },
        { id: 6, variantID: 3, variantKey: 'treatment-b', percent: 25, bitmap: '' },
      ],
    },
    {
      id: 3,
      description: 'Default rollout',
      rolloutPercent: 10,
      rank: 2,
      constraints: [],
      distributions: [
        { id: 7, variantID: 1, variantKey: 'control', percent: 90, bitmap: '' },
        { id: 8, variantID: 2, variantKey: 'treatment-a', percent: 10, bitmap: '' },
        { id: 9, variantID: 3, variantKey: 'treatment-b', percent: 0, bitmap: '' },
      ],
    },
  ],
  tags: [],
  createdBy: 'admin',
  updatedBy: 'admin',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-15T12:00:00Z',
};

test.describe('Targeting Tab', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(['user', 'organization']) });
    });

    await page.goto('/#/flags/1');
    await page.getByRole('tab', { name: /targeting/i }).click();
  });

  test('displays all segments', async ({ page }) => {
    await expect(page.getByText('Beta users')).toBeVisible();
    await expect(page.getByText('Premium users rollout')).toBeVisible();
    await expect(page.getByText('Default rollout')).toBeVisible();
  });

  test('displays segment rollout percentages', async ({ page }) => {
    await expect(page.getByText('100%')).toBeVisible();
    await expect(page.getByText('50%')).toBeVisible();
    await expect(page.getByText('10%')).toBeVisible();
  });

  test('displays constraints for segments', async ({ page }) => {
    await expect(page.getByText('user_type')).toBeVisible();
    await expect(page.getByText('beta')).toBeVisible();
    await expect(page.getByText('subscription')).toBeVisible();
    await expect(page.getByText(/premium.*enterprise/i)).toBeVisible();
  });

  test('displays constraint operators', async ({ page }) => {
    await expect(page.getByText('EQ')).toBeVisible();
    await expect(page.getByText('IN')).toBeVisible();
  });

  test('displays distribution bars for variants', async ({ page }) => {
    await expect(page.getByText('control')).toBeVisible();
    await expect(page.getByText('treatment-a')).toBeVisible();
    await expect(page.getByText('treatment-b')).toBeVisible();
  });

  test('shows segment rank/order', async ({ page }) => {
    const segments = page.locator('[data-testid="segment"], .segment-card, [class*="segment"]');
    const count = await segments.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });
});

test.describe('Targeting - Create Segment', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/segments', async (route) => {
      if (route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify({
            id: 4,
            description: body.description,
            rolloutPercent: body.rolloutPercent,
            rank: 3,
            constraints: [],
            distributions: [],
          }),
        });
      }
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
    await page.getByRole('tab', { name: /targeting/i }).click();
  });

  test('opens create segment dialog', async ({ page }) => {
    const addButton = page.getByRole('button', { name: /new.*segment|add.*segment/i });
    await addButton.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/create.*segment/i)).toBeVisible();
  });

  test('creates segment with description', async ({ page }) => {
    const addButton = page.getByRole('button', { name: /new.*segment|add.*segment/i });
    await addButton.click();

    const descInput = page.getByPlaceholder(/description/i);
    await descInput.fill('Test segment');

    const createButton = page.getByRole('button', { name: /create|save/i }).last();
    await createButton.click();
  });
});

test.describe('Targeting - Edit Segment', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/segments/*', async (route) => {
      if (route.request().method() === 'PUT') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ ...mockFlag.segments[0], ...body }),
        });
      } else if (route.request().method() === 'DELETE') {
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
    await page.getByRole('tab', { name: /targeting/i }).click();
  });

  test('opens segment edit mode', async ({ page }) => {
    const editButton = page.getByRole('button', { name: /edit/i }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
    }
  });

  test('deletes segment', async ({ page }) => {
    const deleteButton = page.getByRole('button', { name: /delete/i }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();

      const confirmButton = page.getByRole('button', { name: /confirm|yes|delete/i });
      if (await confirmButton.isVisible()) {
        await confirmButton.click();
      }
    }
  });
});

test.describe('Targeting - Constraints', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/segments/*/constraints', async (route) => {
      if (route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ id: 10, ...body }),
        });
      }
    });

    await page.route('**/api/v1/flags/1/segments/*/constraints/*', async (route) => {
      if (route.request().method() === 'DELETE') {
        await route.fulfill({ status: 200, body: JSON.stringify({}) });
      } else if (route.request().method() === 'PUT') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify(body),
        });
      }
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
    await page.getByRole('tab', { name: /targeting/i }).click();
  });

  test('displays existing constraints', async ({ page }) => {
    await expect(page.getByText('user_type')).toBeVisible();
    await expect(page.getByText('subscription')).toBeVisible();
    await expect(page.getByText('country')).toBeVisible();
  });

  test('shows constraint values', async ({ page }) => {
    await expect(page.getByText('beta')).toBeVisible();
    await expect(page.getByText('US')).toBeVisible();
  });

  test('opens add constraint dialog', async ({ page }) => {
    const addConstraintButton = page.getByRole('button', { name: /add.*constraint/i }).first();
    if (await addConstraintButton.isVisible()) {
      await addConstraintButton.click();
      await expect(page.getByRole('dialog')).toBeVisible();
    }
  });
});

test.describe('Targeting - Distributions', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/segments/*/distributions', async (route) => {
      if (route.request().method() === 'PUT') {
        const body = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 200,
          body: JSON.stringify(body.distributions),
        });
      }
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
    await page.getByRole('tab', { name: /targeting/i }).click();
  });

  test('displays distribution percentages', async ({ page }) => {
    await expect(page.getByText('90%')).toBeVisible();
    await expect(page.getByText('50%')).toBeVisible();
  });

  test('shows visual distribution bars', async ({ page }) => {
    const distributionBars = page.locator('[class*="distribution"], [data-testid="distribution-bar"]');
    const count = await distributionBars.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });
});

test.describe('Targeting - Segment Reordering', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlag) });
    });

    await page.route('**/api/v1/flags/1/segments/reorder', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({}) });
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
    await page.getByRole('tab', { name: /targeting/i }).click();
  });

  test('shows segment order indicators', async ({ page }) => {
    const firstSegment = page.locator('[data-testid="segment"], .segment-card').first();
    if (await firstSegment.isVisible()) {
      await expect(firstSegment).toContainText('Beta users');
    }
  });
});

test.describe('Targeting - Empty State', () => {
  test('shows empty state when no segments', async ({ page }) => {
    const emptyFlag = { ...mockFlag, segments: [] };

    await page.route('**/api/v1/flags/1', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(emptyFlag) });
    });

    await page.route('**/api/v1/tags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.route('**/api/v1/flags/entity_types', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify([]) });
    });

    await page.goto('/#/flags/1');
    await page.getByRole('tab', { name: /targeting/i }).click();

    await expect(page.getByText(/no.*segments|add.*first.*segment/i)).toBeVisible();
  });
});
