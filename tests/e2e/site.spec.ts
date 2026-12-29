import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const coreRoutes = [
  '/',
  '/about',
  '/research',
  '/research/efficient-transformer-inference',
  '/research/cloudpilot',
  '/research/arabic-machine-translation',
  '/research/rl-routing-robustness',
  '/publications',
  '/projects',
  '/projects/enterprise-policy-assistant',
  '/projects/eurosat-land-cover-classification',
  '/projects/smart-garbage-classification',
  '/projects/ats-cv-builder',
  '/experience',
  '/education',
  '/blog',
  '/cv',
  '/contact',
];

test.describe('Core Routes & Responsive Integrity', () => {
  for (const route of coreRoutes) {
    test(`loads ${route} cleanly without console errors or horizontal overflow`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });

      const res = await page.goto(route, { waitUntil: 'networkidle' });
      expect(res?.status()).toBeLessThan(400);
      await expect(page.locator('h1').first()).toBeVisible();

      // Check desktop horizontal overflow
      const hasOverflowDesktop = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasOverflowDesktop).toBe(false);
      expect(consoleErrors).toEqual([]);
    });
  }

  test('has no horizontal overflow on 320px, 360px, 375px, and 768px viewports', async ({ page }) => {
    for (const width of [320, 360, 375, 768]) {
      await page.setViewportSize({ width, height: 800 });
      for (const route of ['/', '/research/efficient-transformer-inference', '/research/cloudpilot', '/publications', '/projects', '/education', '/cv']) {
        await page.goto(route, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(overflow, `Horizontal overflow at ${width}px on ${route}`).toBe(false);
      }
    }
  });
});

test.describe('Interactive Features', () => {
  test('theme toggle persists across navigation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const initial = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.click('#theme-toggle-btn');
    const toggled = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(toggled).not.toBe(initial);

    await page.goto('/about', { waitUntil: 'networkidle' });
    const persisted = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(persisted).toBe(toggled);
  });

  test('global search dialog opens via button and filters results', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.click('#search-trigger-btn');
    await expect(page.locator('#search-modal')).toBeVisible();
    await page.fill('#global-search-input', 'DistilBERT');
    await expect(page.locator('#search-results-container')).toContainText('Efficient Transformer Inference');
    await page.keyboard.press('Escape');
    await expect(page.locator('#search-modal')).toBeHidden();
  });

  test('DistilBERT interactive benchmark explorer switches tabs and batch sizes', async ({ page }) => {
    await page.goto('/research/efficient-transformer-inference', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '64', exact: true }).click();
    await expect(page.locator('main')).toContainText('Batch Size 64');
    await page.getByRole('tab', { name: /IMDb Accuracy/i }).click();
    await expect(page.locator('main')).toContainText('87.16%');
  });

  test('CloudPilot interactive explorer switches between study panels', async ({ page }) => {
    await page.goto('/research/cloudpilot', { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: /Policy Retrieval/i }).click();
    await expect(page.locator('main')).toContainText('0.414');
    await page.getByRole('tab', { name: /Cross-Layer Ablations/i }).click();
    await expect(page.locator('main')).toContainText('0.708');
  });

  test('Publications filter and BibTeX toggle work', async ({ page }) => {
    await page.goto('/publications', { waitUntil: 'networkidle' });
    await page.fill('#pub-search', 'REGLAT');
    await expect(page.locator('main')).toContainText('AlexandriaX-2026');
    await page.getByRole('button', { name: 'Show BibTeX' }).click();
    await expect(page.locator('main')).toContainText('10.18653/2026.arabicnlp-sharedtasks.105');
  });

  test('Projects category filter works', async ({ page }) => {
    await page.goto('/projects', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Computer Vision' }).click();
    await expect(page.locator('main')).toContainText('EuroSAT');
  });

  test('Academic CV and Technical CV PDFs are reachable and non-empty', async ({ request }) => {
    for (const pdfPath of [
      '/documents/Bakhom_Ramzy_Academic_CV.pdf',
      '/documents/Bakhom_Ramzy_Technical_CV.pdf',
    ]) {
      const res = await request.get(pdfPath);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('pdf');
      const body = await res.body();
      expect(body.length).toBeGreaterThan(50000);
    }
  });

  test('Interactive 3D Language AI Studio supports laptop labs, wall gallery, move, inspect rotation, reset, expand, and static fallback', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const desk = page.locator('#research-desk');
    await expect(desk).toBeVisible();

    // Verify Arabic NLP laptop lab & tile swap
    await page.getByRole('button', { name: /Slide "table" into Place/i }).click();
    await expect(desk).toContainText('The book is on the table.');

    // Verify Retrieval evidence card flip
    await page.getByRole('tab', { name: 'Retrieval' }).click();
    await page.getByRole('button', { name: /Dense \(all-MiniLM-L6-v2\)/i }).click();
    await expect(desk).toContainText('0.414 nDCG@10');

    // Verify Explore the wall & Return to desk
    await page.getByRole('button', { name: 'Explore the wall' }).click();
    await expect(desk).toHaveAttribute('data-wall-mode', 'true');
    await expect(desk).toContainText('Studio Gallery Wall');
    await page.getByRole('button', { name: 'Return to desk', exact: true }).click();
    await expect(desk).toHaveAttribute('data-wall-mode', 'false');

    // Expand workbench from 3 to 7 objects
    await page.getByRole('button', { name: 'Explore my desk' }).click();
    await expect(page.getByRole('button', { name: /CloudPilot Stack/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Guangzhou Notebook/i })).toBeVisible();

    // Select Processor and toggle Batch 64
    await page.getByRole('button', { name: /CPU Processor/i }).click();
    await expect(desk).toHaveAttribute('data-selected-object', 'processor');
    await page.getByRole('button', { name: /Batch 64/i }).click();
    await expect(desk).toContainText('54.31 vs. 63.32');

    // Move, Inspect rotation, Escape close, Reset, and <75k tris / <80 calls budget
    const mode = await desk.getAttribute('data-desk-mode');
    if (mode === '3d') {
      const xBefore = await desk.getAttribute('data-obj-x');
      await page.getByRole('button', { name: 'Move object right' }).click();
      const xAfter = await desk.getAttribute('data-obj-x');
      expect(xAfter).not.toBe(xBefore);

      await page.getByRole('button', { name: 'Inspect Object' }).click();
      await expect(desk).toHaveAttribute('data-inspect-mode', 'true');
      await page.getByRole('button', { name: 'Rotate object right' }).click();
      const rotAfter = await desk.getAttribute('data-obj-roty');
      expect(rotAfter).not.toBe('0');

      await page.keyboard.press('Escape');
      await expect(desk).toHaveAttribute('data-inspect-mode', 'false');

      await page.getByRole('button', { name: 'Reset desk' }).click();
      await expect(desk).toHaveAttribute('data-obj-roty', '0');

      const tris = Number(await desk.getAttribute('data-triangles'));
      const calls = Number(await desk.getAttribute('data-draw-calls'));
      expect(tris).toBeLessThan(75000);
      expect(calls).toBeLessThan(80);
    }

    // Static fallback toggle works
    await page.getByRole('button', { name: 'Static View' }).click();
    await expect(desk).toHaveAttribute('data-desk-mode', 'static');
    await expect(desk).toContainText('Static Studio Gallery');
  });

  test('404 page renders cleanly for unknown routes', async ({ page }) => {
    const res = await page.goto('/this-page-does-not-exist-xyz');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('Page Not Found');
  });
});

test.describe('WCAG 2.2 AA Accessibility (axe-core)', () => {
  for (const route of ['/', '/research/efficient-transformer-inference', '/research/cloudpilot', '/publications', '/projects', '/cv', '/contact']) {
    test(`passes axe-core checks on ${route} in light and dark mode`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });

      // Light mode
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
      const lightResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(lightResults.violations, `Light mode axe violations on ${route}`).toEqual([]);

      // Dark mode (allow 220ms CSS theme transition to settle)
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await page.waitForTimeout(300);
      const darkResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(darkResults.violations, `Dark mode axe violations on ${route}`).toEqual([]);
    });
  }
});
