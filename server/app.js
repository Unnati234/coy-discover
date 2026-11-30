'use strict';

const path = require('node:path');
const express = require('express');
const { getFeed, getMatches, recordSwipe, RequestError } = require('./discover');
const { placeholderPhoto } = require('./photos');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

function noStore(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}

function createApp(db) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/feed', noStore, (req, res) => {
    res.json({ profiles: getFeed(db) });
  });

  app.post('/swipe', noStore, express.json({ limit: '1kb' }), (req, res) => {
    res.json(recordSwipe(db, req.body));
  });

  app.get('/matches', noStore, (req, res) => {
    res.json({ matches: getMatches(db) });
  });

  app.get('/photos/:file', (req, res) => {
    const found = /^(\d+)\.svg$/.exec(req.params.file);
    const row = found && db.prepare('SELECT id, name FROM profiles WHERE id = ?').get(Number(found[1]));
    if (!row) throw new RequestError(404, 'Photo not found.');
    res.type('image/svg+xml').send(placeholderPhoto(row.id, row.name));
  });

  app.use(express.static(PUBLIC_DIR));

  // Four arguments tell Express this is the error handler.
  app.use((error, req, res, next) => {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({
      error: status < 500 && error.expose ? error.message : 'Something went wrong.',
    });
  });

  return app;
}

module.exports = { createApp };
