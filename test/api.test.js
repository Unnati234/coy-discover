'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server/app');
const { openDatabase } = require('../server/db');
const { LIKED_CURRENT_USER } = require('../server/seed-data');

async function startServer(t) {
  const server = createApp(openDatabase(':memory:')).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    get: (path) => fetch(base + path),
    swipe: (body, type = 'application/json') =>
      fetch(`${base}/swipe`, { method: 'POST', headers: { 'Content-Type': type }, body }),
  };
}

test('GET /feed returns profiles without any like information', async (t) => {
  const api = await startServer(t);
  const response = await api.get('/feed');
  const text = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.ok(JSON.parse(text).profiles.length >= 30);
  assert.doesNotMatch(text, /"[^"]*(like|swipe|match)[^"]*"\s*:/i);
});

test('POST /swipe then GET /matches', async (t) => {
  const api = await startServer(t);
  const profileId = LIKED_CURRENT_USER[0];
  const response = await api.swipe(JSON.stringify({ profileId, action: 'like' }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { profileId, action: 'like', matched: true });

  const { matches } = await (await api.get('/matches')).json();
  assert.deepEqual(matches.map((m) => m.id), [profileId]);
});

test('POST /swipe rejects malformed, non-JSON and oversized bodies', async (t) => {
  const api = await startServer(t);
  assert.equal((await api.swipe('{not json')).status, 400);
  assert.equal((await api.swipe('profileId=2&action=like', 'text/plain')).status, 400);
  assert.equal((await api.swipe(JSON.stringify({ pad: 'x'.repeat(5000) }))).status, 413);
});

test('the database and server files are not downloadable', async (t) => {
  const api = await startServer(t);
  for (const path of ['/data/discover.db', '/server/seed-data.js', '/swipes']) {
    assert.equal((await api.get(path)).status, 404, path);
  }
});

test('placeholder photos are served locally', async (t) => {
  const api = await startServer(t);
  const response = await api.get('/photos/2.svg');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /image\/svg\+xml/);
  assert.equal((await api.get('/photos/9999.svg')).status, 404);
});
