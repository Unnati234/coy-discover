'use strict';

const path = require('node:path');
const { createApp } = require('./app');
const { openDatabase } = require('./db');

const port = Number(process.env.PORT) || 3000;
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'discover.db');

createApp(openDatabase(dbPath)).listen(port, (error) => {
  if (error) throw error;
  console.log(`Discover is running at http://localhost:${port}`);
});
