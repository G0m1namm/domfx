import { expect, test } from '@playwright/test';
import sharp from 'sharp';

// Chromium can recomposite a still page with one-level noise on a few pixels after
// a visibility change, so a retained frame matches within that tolerance. A running
// effect changes many pixels by far more.
async function sameFrame(a: Buffer, b: Buffer) {
  const [left, right] = await Promise.all(
    [a, b].map((png) => sharp(png).raw().toBuffer({ resolveWithObject: true })),
  );
  if (left.info.width !== right.info.width || left.info.height !== right.info.height) {
    return false;
  }
  return left.data.every((value, index) => Math.abs(value - right.data[index]) <= 2);
}

// Real browser/GPU checks of the production gallery's attachment ownership.
test('visibility recovery replaces invalidated captures and preserves preview pause', async ({
  page,
}) => {
  let releaseFonts!: () => void;
  const fontsReady = new Promise<void>((resolve) => {
    releaseFonts = resolve;
  });
  await page.route('**/fonts/*.woff2', async (route) => {
    await fontsReady;
    await route.continue();
  });
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value });
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: value ? 'hidden' : 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-search-open]')).toBeVisible();
    await setHidden(true);
    releaseFonts();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('canvas')).toHaveCount(0);
    await setHidden(false);
    await expect(page.locator('.header-effect-host')).toHaveAttribute('data-status', 'active');
    await page.getByRole('button', { name: 'Try Frost', exact: true }).click();
    await expect(page.locator('[data-preview-status]')).toContainText('Live preview');
    await page.getByRole('button', { name: 'Pause effect' }).click();
    let pausedFrame = await page.locator('.dialog-stage').screenshot();
    // Let the compositor settle before comparing the retained paused frame.
    await expect
      .poll(async () => {
        const next = await page.locator('.dialog-stage').screenshot();
        const unchanged = await sameFrame(pausedFrame, next);
        pausedFrame = next;
        return unchanged;
      })
      .toBe(true);
    await setHidden(true);
    await expect(page.locator('canvas')).toHaveCount(0);
    await setHidden(false);
    await expect(page.locator('[data-preview-status]')).toContainText('Preview paused');
    await expect(page.locator('.dialog-stage canvas')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Resume effect' })).toBeVisible();
    await expect
      .poll(async () => sameFrame(pausedFrame, await page.locator('.dialog-stage').screenshot()))
      .toBe(true);
  } finally {
    releaseFonts();
  }
});

test('marketing controls work after an actual back/forward-cache restore', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.addEventListener('pageshow', (event) => {
      document.documentElement.dataset.testPersisted = String(event.persisted);
    });
  });
  await page.goto('/');
  await expect(page.locator('.header-effect-host')).toHaveAttribute(
    'data-reason',
    'reduced-motion',
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('[data-closing-pause]')).toBeEnabled();
  await page.goto('/effects/');
  await page.goBack({ waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-test-persisted', 'true');
  await expect(page.locator('.header-effect-host')).toHaveAttribute(
    'data-reason',
    'reduced-motion',
  );
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.locator('[data-closing-pause]').click();
  await expect(page.locator('.header-effect-host')).toHaveAttribute('data-status', 'active');
  await page.getByRole('button', { name: 'Search effects and documentation', exact: true }).click();
  await expect(page.locator('#site-search')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Try Frost', exact: true }).click();
  await expect(page.locator('[data-preview-status]')).toContainText('Live preview');
  await expect(page.locator('.dialog-stage canvas')).toHaveCount(1);
});

test('header and closing artwork share timing with a stronger closing effect', async ({ page }) => {
  const errors: string[] = [];
  const fontRequests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (/\/fonts\/.*\.(woff2?|ttf|otf)(?:\?|$)/.test(request.url())) {
      fontRequests.push(request.url());
    }
  });
  await page.goto('/');
  const header = page.locator('.header-effect-host');
  const closing = page.locator('#closing-content');
  await expect(header).toHaveAttribute('data-status', 'active');
  await page.locator('[data-closing-target]').scrollIntoViewIfNeeded();
  await expect(closing.locator('[data-closing-host]')).toHaveAttribute('data-status', 'active');
  const initialFontRequests = [...fontRequests];
  const snapshot = () =>
    page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('.header-effect-host')!;
      const closing = document.querySelector<HTMLElement>('#closing-content')!;
      return {
        header: [header.dataset.effect, header.dataset.time, header.dataset.intensity],
        closing: [closing.dataset.effect, closing.dataset.time, closing.dataset.intensity],
      };
    });
  let state = await snapshot();
  expect(state.closing.slice(0, 2)).toEqual(state.header.slice(0, 2));
  expect(Number(state.closing[2])).toBeGreaterThanOrEqual(Number(state.header[2]));
  await expect.poll(async () => Number((await snapshot()).closing[2])).toBe(1);
  state = await snapshot();
  expect(Number(state.header[2])).toBeLessThan(1);
  const first = state.header[0];
  await expect.poll(async () => (await snapshot()).header[0], { timeout: 16000 }).not.toBe(first);
  await expect(header).toHaveAttribute('data-status', 'active');
  await expect(closing.locator('[data-closing-host]')).toHaveAttribute('data-status', 'active');
  expect(fontRequests).toEqual(initialFontRequests);
  await page.locator('[data-closing-pause]').click();
  await expect(page.locator('[data-closing-pause]')).toHaveAttribute('aria-pressed', 'true');
  state = await snapshot();
  await page.locator('#hero-title').scrollIntoViewIfNeeded();
  await expect(closing.locator('canvas')).toHaveCount(0);
  await page.locator('[data-closing-target]').scrollIntoViewIfNeeded();
  await expect(closing.locator('canvas')).toHaveCount(1);
  expect(await snapshot()).toEqual(state);
  await page.locator('[data-closing-pause]').click();
  await expect(page.locator('[data-closing-pause]')).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await snapshot()).header[1]).not.toBe(state.header[1]);
  state = await snapshot();
  expect(state.closing.slice(0, 2)).toEqual(state.header.slice(0, 2));
  expect(Number(state.closing[2])).toBeGreaterThanOrEqual(Number(state.header[2]));
  expect(fontRequests).toEqual(initialFontRequests);
  expect(errors).toEqual([]);
});

test('scrolling restores text effects without fetching warmed fonts again', async ({ page }) => {
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (/\/fonts\/.*\.woff2(?:\?|$)/.test(request.url())) {
      fonts.push(request.url());
    }
  });
  await page.goto('/');
  const textHost = page.locator('.gsap-effect-heading');
  for (let pass = 0; pass < 2; pass += 1) {
    await textHost.scrollIntoViewIfNeeded();
    await expect(textHost).toHaveAttribute('data-status', 'active');
    const warmed = [...fonts];
    await page.locator('#hero-title').scrollIntoViewIfNeeded();
    await expect(textHost.locator('canvas')).toHaveCount(0);
    await textHost.scrollIntoViewIfNeeded();
    await expect(textHost).toHaveAttribute('data-status', 'active');
    await expect(textHost.locator('canvas')).toHaveCount(1);
    expect(fonts).toEqual(warmed);
  }
});

test('reduced motion removes output and requires explicit resume after recovery', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.header-effect-host canvas')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('[data-closing-pause]')).toBeDisabled();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('[data-closing-pause]')).toBeEnabled();
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.locator('[data-closing-pause]').click();
  await expect(page.locator('.header-effect-host canvas')).toHaveCount(1);
  await page.getByRole('button', { name: 'Try Frost', exact: true }).click();
  await expect(page.locator('[data-preview-status]')).toContainText('Live preview');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.dialog-stage canvas')).toHaveCount(0);
  await expect(page.locator('[data-box-pause]')).toBeDisabled();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.getByRole('button', { name: 'Start effect' })).toBeEnabled();
  for (const hidden of [true, false]) {
    await page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value });
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: value ? 'hidden' : 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  }
  await expect(page.locator('.dialog-stage canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Start effect' }).click();
  await expect(page.locator('.dialog-stage canvas')).toHaveCount(1);
});

test('reduced motion synchronizes playback when a media getter precedes change delivery', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);
    let marketingMotion: MediaQueryList | undefined;
    window.matchMedia = (query) => {
      const result = matchMedia(query);
      if (!marketingMotion && query === '(prefers-reduced-motion: reduce)') {
        marketingMotion = result;
      }
      return result;
    };
    Object.defineProperty(window, 'readMarketingMotion', {
      value: () => marketingMotion?.matches,
    });
  });
  await page.goto('/');
  await expect(page.locator('.header-effect-host canvas')).toHaveCount(1);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  // Read the page's native query before Chromium delivers its queued change event.
  // This reproduces the getter ordering possible in the marketing animation tick.
  const sample = await session.send('Runtime.evaluate', {
    expression: 'window.readMarketingMotion()',
  });
  expect(sample.result.value).toBe(true);
  const playback = page.locator('[data-closing-pause]');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(playback).toBeDisabled();
  await expect(playback).toHaveAccessibleName('Reduced motion');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(playback).toBeEnabled();
  await expect(playback).toHaveAccessibleName('Resume automatic effects');
  await expect(page.locator('canvas')).toHaveCount(0);
  await playback.click();
  await expect(page.locator('.header-effect-host canvas')).toHaveCount(1);
});

// Page zoom raises the device pixel ratio; Safari at 175% and 200% reaches 3.5 and 4.
for (const dpr of [3.5, 4]) {
  test(`the Fire preview paints at DPR ${dpr} within the capture budget`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL, deviceScaleFactor: dpr });
    try {
      const page = await context.newPage();
      await page.goto('/effects/');
      await page.getByRole('button', { name: 'Try Fire', exact: true }).click();
      await expect(page.locator('[data-preview-status]')).toContainText('Live preview');
      const canvas = page.locator('.dialog-stage canvas');
      await expect(canvas).toHaveCount(1);
      const size = await canvas.evaluate((node: HTMLCanvasElement) => ({
        pixels: node.width * node.height,
        density: node.width / node.getBoundingClientRect().width,
      }));
      expect(size.pixels).toBeLessThanOrEqual(1_000_000);
      expect(size.density).toBeGreaterThanOrEqual(1);
      expect(size.density).toBeLessThan(dpr);
    } finally {
      await context.close();
    }
  });
}

for (const dpr of [1, 2]) {
  test(`preview zoom retains one layer and disposes on close at DPR ${dpr}`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL, deviceScaleFactor: dpr });
    try {
      const page = await context.newPage();
      await page.goto('/effects/');
      await page.getByRole('button', { name: 'Try Dither', exact: true }).click();
      await expect(page.locator('[data-preview-status]')).toContainText('Live preview');
      await page.getByRole('button', { name: 'Shape', exact: true }).click();
      for (const name of ['SVG', 'Image', 'Text']) {
        await page.getByRole('radio', { name, exact: true }).check();
        await expect(page.locator('[data-preview-status]')).toContainText('Live preview');
        await expect(page.locator('.dialog-stage canvas')).toHaveCount(1);
      }
      await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
      await expect(page.locator('[data-zoom-label]')).toHaveText('150%');
      await expect(page.locator('.dialog-stage canvas')).toHaveCount(1);
      await page.getByRole('button', { name: 'Close preview' }).click();
      await expect(page.locator('.dialog-stage canvas')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Try Dither', exact: true })).toBeFocused();
    } finally {
      await context.close();
    }
  });
}
