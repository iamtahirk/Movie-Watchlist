import { cpSync, mkdirSync, rmSync } from 'node:fs';

// Publish only the assets the two pages use. Never ship a key module or .env.
for (const folder of ['watchlist-public', 'generated-functions']) {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
}
for (const file of ['index.html', 'watchlist.html', 'movies.js', 'css', 'images']) {
  cpSync(file, 'watchlist-public/' + file, { recursive: true });
}
cpSync('omdb.mjs', 'generated-functions/omdb.mjs');
