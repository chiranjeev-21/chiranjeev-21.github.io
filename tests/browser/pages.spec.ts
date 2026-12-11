import { test, expect } from '@playwright/test';

test.skip(process.env.PORTFOLIO_PAGES !== '1', 'Requires npm run build:pages');

test('Pages production build serves its snapshot, assets, and refreshable deep links', async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const snapshot = await request.get('/api/github-pinned.json');
  expect(snapshot.status()).toBe(200);
  const feed = await snapshot.json();
  expect(feed.source).toBe('github');
  expect(feed.items.length).toBeGreaterThan(0);
  expect(feed.message).toMatch(/snapshot refreshed/);

  const home = await page.goto('/');
  expect(home?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Chiranjeev Singh' })).toBeVisible();
  await expect(page.getByText(feed.message)).toBeAttached();
  for (const [path, heading] of [
    ['/projects/crimeclix', 'CrimeClix'],
    ['/writing/retrieval-is-not-evidence', 'Retrieval is not evidence.'],
    ['/playbox', 'The playbox.'],
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
  }
  for (const path of [
    '/fonts/geist-variable.woff2',
    '/images/orbit/dawn-wide.webp',
    '/resume/Chiranjeev-Singh-Resume.pdf',
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).not.toContain('text/html');
  }
  expect(errors).toEqual([]);
});
