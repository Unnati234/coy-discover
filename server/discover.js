'use strict';

const { CURRENT_USER } = require('./seed-data');

const ME = CURRENT_USER.id;
const ACTIONS = ['like', 'pass'];

// Explicit allow-list: only these columns can ever reach the client.
const PUBLIC_COLUMNS = 'p.id, p.name, p.age, p.photo, p.bio, p.city, p.college, p.interests';

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

function toProfile(row) {
  return { ...row, interests: JSON.parse(row.interests) };
}

// Profiles the user has not swiped on yet. Incoming likes are never read here.
function getFeed(db) {
  return db.prepare(`
    SELECT ${PUBLIC_COLUMNS}
    FROM profiles p
    WHERE p.id <> :me
      AND NOT EXISTS (
        SELECT 1 FROM swipes s WHERE s.swiper_id = :me AND s.target_id = p.id
      )
    ORDER BY p.feed_rank
  `).all({ me: ME }).map(toProfile);
}

// A match is derived from two 'like' rows, so it cannot drift out of sync.
function getMatches(db) {
  return db.prepare(`
    SELECT ${PUBLIC_COLUMNS}, MAX(mine.created_at, theirs.created_at) AS matchedAt
    FROM swipes mine
    JOIN swipes theirs
      ON theirs.swiper_id = mine.target_id AND theirs.target_id = mine.swiper_id
    JOIN profiles p ON p.id = mine.target_id
    WHERE mine.swiper_id = :me AND mine.action = 'like' AND theirs.action = 'like'
    ORDER BY matchedAt DESC, mine.rowid DESC
  `).all({ me: ME }).map(toProfile);
}

function parseSwipe(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new RequestError(400, 'Send a JSON object with profileId and action.');
  }
  const { profileId, action } = body;
  if (!Number.isSafeInteger(profileId) || profileId < 1) {
    throw new RequestError(400, 'profileId must be a positive integer.');
  }
  if (!ACTIONS.includes(action)) {
    throw new RequestError(400, "action must be 'like' or 'pass'.");
  }
  if (profileId === ME) {
    throw new RequestError(400, 'You cannot swipe on yourself.');
  }
  return { profileId, action };
}

/**
 * Records a like or pass. The first decision is final.
 * Sending the same decision again returns the same answer (safe to retry);
 * sending the opposite decision is rejected with 409.
 */
function recordSwipe(db, body) {
  const { profileId, action } = parseSwipe(body);

  db.exec('BEGIN IMMEDIATE');
  try {
    if (!db.prepare('SELECT 1 FROM profiles WHERE id = ?').get(profileId)) {
      throw new RequestError(404, 'Profile not found.');
    }

    const earlier = db
      .prepare('SELECT action FROM swipes WHERE swiper_id = ? AND target_id = ?')
      .get(ME, profileId);

    if (earlier && earlier.action !== action) {
      throw new RequestError(409, 'You have already swiped on this profile.');
    }
    if (!earlier) {
      db.prepare('INSERT INTO swipes (swiper_id, target_id, action) VALUES (?, ?, ?)')
        .run(ME, profileId, action);
    }

    // Their like is only looked at when the user has liked them,
    // so a pass can never reveal anything.
    const matched = action === 'like' && Boolean(
      db.prepare(
        "SELECT 1 FROM swipes WHERE swiper_id = ? AND target_id = ? AND action = 'like'"
      ).get(profileId, ME)
    );

    db.exec('COMMIT');
    return { profileId, action, matched };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

module.exports = { getFeed, getMatches, recordSwipe, RequestError };
