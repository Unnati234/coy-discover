'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../server/db');
const { getFeed, getMatches, recordSwipe } = require('../server/discover');
const { PROFILES, LIKED_CURRENT_USER } = require('../server/seed-data');

const LIKER = LIKED_CURRENT_USER[0];
const NON_LIKER = PROFILES.find((p) => !LIKED_CURRENT_USER.includes(p.id)).id;
const PUBLIC_KEYS = ['age', 'bio', 'city', 'college', 'id', 'interests', 'name', 'photo'];

const freshDb = () => openDatabase(':memory:');
const ids = (profiles) => profiles.map((p) => p.id);
const status = (code) => (error) => error.status === code;

test('seeds at least 30 profiles, some of whom already like the user', () => {
  assert.ok(getFeed(freshDb()).length >= 30);
  assert.ok(LIKED_CURRENT_USER.length > 0);
  assert.ok(LIKED_CURRENT_USER.length < PROFILES.length);
});

test('every profile has the required fields', () => {
  for (const p of getFeed(freshDb())) {
    assert.ok(p.name && p.age >= 18 && p.photo && p.bio, `incomplete profile ${p.id}`);
    assert.ok(p.city || p.college);
    assert.ok(p.interests.length > 0);
  }
});

test('feed exposes only public fields and excludes the user', () => {
  const feed = getFeed(freshDb());
  for (const profile of feed) assert.deepEqual(Object.keys(profile).sort(), PUBLIC_KEYS);
  assert.ok(!ids(feed).includes(1));
});

test('feed is identical whether or not anyone has liked the user', () => {
  const withLikes = freshDb();
  const withoutLikes = freshDb();
  withoutLikes.exec('DELETE FROM swipes WHERE target_id = 1');
  assert.deepEqual(getFeed(withLikes), getFeed(withoutLikes));
});

test('incoming likes alone never show up in matches', () => {
  assert.deepEqual(getMatches(freshDb()), []);
});

test('liking someone who liked you creates a match', () => {
  const db = freshDb();
  assert.equal(recordSwipe(db, { profileId: LIKER, action: 'like' }).matched, true);
  assert.deepEqual(ids(getMatches(db)), [LIKER]);
  assert.ok(getMatches(db)[0].matchedAt);
});

test('liking someone who has not liked you does not match', () => {
  const db = freshDb();
  assert.equal(recordSwipe(db, { profileId: NON_LIKER, action: 'like' }).matched, false);
  assert.deepEqual(getMatches(db), []);
});

test('passing gives the same answer for likers and non-likers', () => {
  const db = freshDb();
  const onLiker = recordSwipe(db, { profileId: LIKER, action: 'pass' });
  const onOther = recordSwipe(db, { profileId: NON_LIKER, action: 'pass' });
  assert.deepEqual({ ...onLiker, profileId: 0 }, { ...onOther, profileId: 0 });
  assert.equal(onLiker.matched, false);
  assert.deepEqual(getMatches(db), []);
});

test('a swiped profile never returns to the feed', () => {
  const db = freshDb();
  recordSwipe(db, { profileId: LIKER, action: 'like' });
  recordSwipe(db, { profileId: NON_LIKER, action: 'pass' });
  const remaining = ids(getFeed(db));
  assert.ok(!remaining.includes(LIKER) && !remaining.includes(NON_LIKER));
  assert.equal(remaining.length, PROFILES.length - 2);
});

test('repeating the same swipe is safe and records it once', () => {
  const db = freshDb();
  const first = recordSwipe(db, { profileId: LIKER, action: 'like' });
  const again = recordSwipe(db, { profileId: LIKER, action: 'like' });
  assert.deepEqual(again, first);
  assert.equal(getMatches(db).length, 1);
});

test('a decision cannot be changed afterwards', () => {
  const db = freshDb();
  recordSwipe(db, { profileId: LIKER, action: 'pass' });
  assert.throws(() => recordSwipe(db, { profileId: LIKER, action: 'like' }), status(409));
  assert.deepEqual(getMatches(db), []);
});

test('rejects invalid input without recording anything', () => {
  const db = freshDb();
  const bad = [
    undefined, null, [], 'like', {},
    { profileId: '2', action: 'like' },
    { profileId: 2.5, action: 'like' },
    { profileId: -2, action: 'like' },
    { profileId: 2, action: 'superlike' },
    { profileId: 2 },
    { profileId: 1, action: 'like' },
  ];
  for (const body of bad) {
    assert.throws(() => recordSwipe(db, body), status(400), JSON.stringify(body));
  }
  assert.throws(() => recordSwipe(db, { profileId: 9999, action: 'like' }), status(404));
  assert.equal(getFeed(db).length, PROFILES.length);
});

test('you can swipe through everyone and match exactly the likers', () => {
  const db = freshDb();
  for (const p of getFeed(db)) recordSwipe(db, { profileId: p.id, action: 'like' });
  assert.deepEqual(getFeed(db), []);
  assert.deepEqual(ids(getMatches(db)).sort((a, b) => a - b), LIKED_CURRENT_USER);
});

test('swipes and matches persist after the database is reopened', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'discover-'));
  const file = path.join(dir, 'test.db');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const first = openDatabase(file);
  recordSwipe(first, { profileId: LIKER, action: 'like' });
  first.close();

  const second = openDatabase(file);
  assert.deepEqual(ids(getMatches(second)), [LIKER]);
  assert.ok(!ids(getFeed(second)).includes(LIKER));
  assert.equal(getFeed(second).length, PROFILES.length - 1);
  second.close();
});
