const { copyFile, mkdir, writeFile } = require('node:fs/promises');
const { resolve, join } = require('node:path');
const { handlePinnedQuestRequest } = require('../server/githubPinned');
const { buildContent } = require('../src/data/content.ts');

async function buildPages(directory = resolve(__dirname, '../dist'), env = process.env) {
  let feed;
  await handlePinnedQuestRequest(
    { method: 'GET' },
    {
      setHeader() {},
      end(body) {
        feed = JSON.parse(body);
      },
    },
    env
  );
  // Keep the last working deployment if GitHub is unavailable during a refresh.
  if (feed.source !== 'github' || !feed.items.length) {
    throw new Error('Public GitHub snapshot unavailable; leaving the existing deployment intact.');
  }
  feed.message = `Public GitHub snapshot refreshed ${new Date().toISOString()}. Refreshes daily.`;
  await mkdir(join(directory, 'api'), { recursive: true });
  await writeFile(join(directory, 'api/github-pinned.json'), JSON.stringify(feed));
  await writeFile(join(directory, '.nojekyll'), '');

  const content = buildContent(feed);
  const routes = [
    'playbox',
    'projects',
    'writing',
    ...content.projects.map(project => `projects/${project.slug}`),
    ...content.notes.map(note => `writing/${note.slug}`),
    ...['about', 'engineering', 'ai-lab', 'projects', 'creative', 'hush', 'writing', 'contact'].map(
      world => `world/${world}`
    ),
  ];
  for (const route of routes) {
    await mkdir(join(directory, route), { recursive: true });
    await copyFile(join(directory, 'index.html'), join(directory, route, 'index.html'));
  }
  await copyFile(join(directory, 'index.html'), join(directory, '404.html'));
  return { feed, routes };
}

if (require.main === module) {
  buildPages().then(
    ({ routes }) =>
      console.log(`GitHub Pages: public feed and ${routes.length} direct routes ready.`),
    error => {
      console.error(error.message);
      process.exitCode = 1;
    }
  );
}

module.exports = { buildPages };
