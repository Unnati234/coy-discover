'use strict';

// Deletes all swipes. The database is re-seeded on the next start.
const fs = require('node:fs');
const path = require('node:path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'discover.db');
for (const suffix of ['', '-journal', '-wal', '-shm']) {
  fs.rmSync(dbPath + suffix, { force: true });
}
console.log('Demo data reset. Start the app again with: npm start');
