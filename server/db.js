'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { CURRENT_USER, PROFILES, LIKED_CURRENT_USER } = require('./seed-data');

const SCHEMA = `
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS profiles (
    id        INTEGER PRIMARY KEY,
    name      TEXT    NOT NULL,
    age       INTEGER NOT NULL CHECK (age >= 18),
    photo     TEXT    NOT NULL,
    bio       TEXT    NOT NULL,
    city      TEXT,
    college   TEXT,
    interests TEXT    NOT NULL,
    feed_rank TEXT    NOT NULL,
    CHECK (city IS NOT NULL OR college IS NOT NULL)
  );

  CREATE TABLE IF NOT EXISTS swipes (
    swiper_id  INTEGER NOT NULL REFERENCES profiles(id),
    target_id  INTEGER NOT NULL REFERENCES profiles(id),
    action     TEXT    NOT NULL CHECK (action IN ('like', 'pass')),
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (swiper_id, target_id),
    CHECK (swiper_id <> target_id)
  );
`;

// A fixed shuffle that depends only on the id, so the feed order
// carries no information about who has liked the user.
function feedRank(id) {
  return crypto.createHash('sha256').update(`feed:${id}`).digest('hex');
}

function seedIfEmpty(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM profiles').get().n > 0) return;

  const addProfile = db.prepare(`
    INSERT INTO profiles (id, name, age, photo, bio, city, college, interests, feed_rank)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const addLike = db.prepare(
    "INSERT INTO swipes (swiper_id, target_id, action) VALUES (?, ?, 'like')"
  );

  db.exec('BEGIN');
  try {
    for (const p of [CURRENT_USER, ...PROFILES]) {
      addProfile.run(
        p.id, p.name, p.age, `/photos/${p.id}.svg`, p.bio, p.city, p.college,
        JSON.stringify(p.interests), feedRank(p.id)
      );
    }
    for (const likerId of LIKED_CURRENT_USER) addLike.run(likerId, CURRENT_USER.id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function openDatabase(filename) {
  if (filename !== ':memory:') fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(SCHEMA);
  seedIfEmpty(db);
  return db;
}

module.exports = { openDatabase };
