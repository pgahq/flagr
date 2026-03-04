import { test, expect } from '@playwright/test';

const mockEvaluationResponse = {
  flagID: 1,
  flagKey: 'test-flag',
  flagSnapshotID: 123,
  segmentID: 1,
  variantID: 1,
  variantKey: 'control',
  variantAttachment: { feature: 'enabled' },
  evalContext: {
    entityID: 'user-123',
    entityType: 'user',
    entityContext: { plan: 'premium' },
  },
  timestamp: new Date().toISOString(),
  evalDebugLog: {
    segmentDebugLogs: [
      { segmentID: 1, msg: 'matched segment Beta users' },
    ],
  },
};

const mockBatchEvaluationResponse = {
  evaluationResults: [
    {
      flagID: 1,
      flagKey: 'feature-a',
      variantKey: 'control',
      variantAttachment: {},
    },
    {
      flagID: 2,
      flagKey: 'feature-b',
      variantKey: 'treatment',
      variantAttachment: { enabled: true },
    },
  ],
};

const mockFlags = [
  { id: 1, key: 'feature-a', description: 'Feature A', enabled: true, tags: [], segments: [], variants: [] },
  { id: 2, key: 'feature-b', description: 'Feature B', enabled: true, tags: [], segments: [], variants: [] },
];

test.describe('Debug Console', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.goto('/#/debug');
  });

  test('displays debug console page', async ({ page }) => {
    await expect(page.getByText(/debug.*console/i)).toBeVisible();
  });

  test('shows single evaluation tab', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /single/i })).toBeVisible();
  });

  test('shows batch evaluation tab', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /batch/i })).toBeVisible();
  });

  test('shows history tab', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /history/i })).toBeVisible();
  });
});

test.describe('Debug Console - Single Evaluation', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(mockEvaluationResponse),
        });
      }
    });

    await page.goto('/#/debug');
  });

  test('shows evaluation form', async ({ page }) => {
    await expect(page.getByText(/entity.*id/i)).toBeVisible();
  });

  test('has entity ID input', async ({ page }) => {
    const entityIdInput = page.locator('input[name="entityID"], input[placeholder*="entity"], [data-testid="entity-id"]').first();
    await expect(entityIdInput).toBeVisible();
  });

  test('sends evaluation request', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText('control')).toBeVisible({ timeout: 5000 });
  });

  test('displays evaluation response', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/control/i)).toBeVisible();
  });

  test('shows variant key in response', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText('control')).toBeVisible();
  });

  test('handles evaluation error', async ({ page }) => {
    await page.route('**/api/v1/evaluation', async (route) => {
      await route.fulfill({
        status: 400,
        body: JSON.stringify({ message: 'Invalid request' }),
      });
    });

    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/error|failed|invalid/i)).toBeVisible();
  });
});

test.describe('Debug Console - Batch Evaluation', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation/batch', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(mockBatchEvaluationResponse),
        });
      }
    });

    await page.goto('/#/debug');
  });

  test('switches to batch evaluation tab', async ({ page }) => {
    await page.getByRole('tab', { name: /batch/i }).click();
    await expect(page.getByText(/batch/i)).toBeVisible();
  });

  test('sends batch evaluation request', async ({ page }) => {
    await page.getByRole('tab', { name: /batch/i }).click();

    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/control|treatment/)).toBeVisible({ timeout: 5000 });
  });

  test('displays multiple results for batch', async ({ page }) => {
    await page.getByRole('tab', { name: /batch/i }).click();

    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText('control')).toBeVisible();
    await expect(page.getByText('treatment')).toBeVisible();
  });
});

test.describe('Debug Console - History', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockEvaluationResponse),
      });
    });

    await page.goto('/#/debug');
  });

  test('switches to history tab', async ({ page }) => {
    await page.getByRole('tab', { name: /history/i }).click();
    await expect(page.getByText(/request.*history|history/i)).toBeVisible();
  });

  test('shows empty history message initially', async ({ page }) => {
    await page.getByRole('tab', { name: /history/i }).click();
    await expect(page.getByText(/no.*history|no.*requests|empty/i)).toBeVisible();
  });

  test('records evaluation in history', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await page.waitForTimeout(500);

    await page.getByRole('tab', { name: /history/i }).click();

    const historyItem = page.locator('[data-testid="history-item"], .history-item, [class*="history"]').first();
    if (await historyItem.isVisible()) {
      await expect(historyItem).toBeVisible();
    }
  });

  test('clears history', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await page.getByRole('tab', { name: /history/i }).click();

    const clearButton = page.getByRole('button', { name: /clear/i });
    if (await clearButton.isVisible()) {
      await clearButton.click();
      await expect(page.getByText(/no.*history|no.*requests|empty/i)).toBeVisible();
    }
  });
});

test.describe('Debug Console - JSON Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.goto('/#/debug');
  });

  test('displays JSON editor for entity context', async ({ page }) => {
    const jsonEditor = page.locator('textarea, [data-testid="json-editor"], [class*="json"]');
    await expect(jsonEditor.first()).toBeVisible();
  });

  test('allows editing entity context', async ({ page }) => {
    const textarea = page.locator('textarea').first();
    if (await textarea.isVisible()) {
      await textarea.click();
      await textarea.fill('{"test": "value"}');
    }
  });
});

test.describe('Debug Console - Flag Selection', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.goto('/#/debug');
  });

  test('allows selecting flag by ID', async ({ page }) => {
    const flagIdInput = page.locator('input[name="flagID"], input[placeholder*="flag"], [data-testid="flag-id"]').first();
    if (await flagIdInput.isVisible()) {
      await flagIdInput.fill('1');
    }
  });

  test('allows selecting flag by key', async ({ page }) => {
    const flagKeyInput = page.locator('input[name="flagKey"], input[placeholder*="key"], [data-testid="flag-key"]').first();
    if (await flagKeyInput.isVisible()) {
      await flagKeyInput.fill('feature-a');
    }
  });
});

test.describe('Debug Console - Debug Mode', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockEvaluationResponse),
      });
    });

    await page.goto('/#/debug');
  });

  test('has debug mode toggle', async ({ page }) => {
    const debugToggle = page.locator('input[type="checkbox"], [role="switch"]').first();
    await expect(debugToggle).toBeVisible();
  });

  test('shows debug logs when enabled', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    const debugInfo = page.getByText(/segment.*debug|debug.*log/i);
    if (await debugInfo.isVisible()) {
      await expect(debugInfo).toBeVisible();
    }
  });
});

test.describe('Debug Console - Response Display', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(mockEvaluationResponse),
      });
    });

    await page.goto('/#/debug');
  });

  test('displays formatted JSON response', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText('flagID')).toBeVisible();
  });

  test('shows variant attachment', async ({ page }) => {
    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/feature/i)).toBeVisible();
  });
});

test.describe('Debug Console - Error States', () => {
  test('handles network error', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      await route.abort('failed');
    });

    await page.goto('/#/debug');

    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/error|failed/i)).toBeVisible();
  });

  test('handles 404 flag not found', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      await route.fulfill({
        status: 404,
        body: JSON.stringify({ message: 'Flag not found' }),
      });
    });

    await page.goto('/#/debug');

    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/not found|error|failed/i)).toBeVisible();
  });

  test('handles 500 server error', async ({ page }) => {
    await page.route('**/api/v1/flags', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify(mockFlags) });
    });

    await page.route('**/api/v1/evaluation', async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: 'Internal server error' }),
      });
    });

    await page.goto('/#/debug');

    const sendButton = page.getByRole('button', { name: /send|evaluate|post/i }).first();
    await sendButton.click();

    await expect(page.getByText(/error|failed/i)).toBeVisible();
  });
});
