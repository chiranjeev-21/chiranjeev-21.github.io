const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, writeFile, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { buildPages } = require('../scripts/build-pages.cjs');

afterEach(() => mock.restoreAll());

test('Pages generates a public snapshot and directly addressable portfolio routes', async () => {
  mock.method(global, 'fetch', async () => ({
    ok: true,
    json: async () => [
      {
        id: 1,
        name: 'Public-Project',
        html_url: 'https://github.com/example/Public-Project',
        updated_at: '2026-12-11T00:00:00Z',
      },
    ],
  }));
  const directory = await mkdtemp(join(tmpdir(), 'portfolio-pages-'));
  try {
    await writeFile(join(directory, 'index.html'), '<div id="root"></div>');
    const { routes } = await buildPages(directory, { GITHUB_PROFILE_LOGIN: 'example' });
    for (const route of [
      'projects/crimeclix',
      'projects/repo-public-project',
      'writing/retrieval-is-not-evidence',
      'world/hush',
      'playbox',
    ]) {
      assert.ok(routes.includes(route), route);
      assert.equal(
        await readFile(join(directory, route, 'index.html'), 'utf8'),
        '<div id="root"></div>'
      );
    }
    const feed = JSON.parse(await readFile(join(directory, 'api/github-pinned.json'), 'utf8'));
    assert.equal(feed.source, 'github');
    assert.match(feed.message, /snapshot refreshed/);
    assert.equal(await readFile(join(directory, '404.html'), 'utf8'), '<div id="root"></div>');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('failed snapshot refresh does not replace a working deployment', async () => {
  mock.method(global, 'fetch', async () => {
    throw new Error('GitHub unavailable');
  });
  await assert.rejects(
    buildPages(join(tmpdir(), 'unused-portfolio-pages'), { GITHUB_PROFILE_LOGIN: 'example' }),
    /leaving the existing deployment intact/
  );
});
