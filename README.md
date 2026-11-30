# Discover

A swipe-based "Discover" tab, built for the Coy SDE Intern assignment. A like stays private unless it is mutual.

## Run it

You need **Node.js 22.13 or newer** (it uses the built-in `node:sqlite`, so there is no database to install).

```bash
npm install
npm start        # builds the frontend, then serves http://localhost:3000
npm test         # backend and API tests
npm run reset    # clears all swipes (stop the server first)
```

To try it on a phone, connect it to the same Wi-Fi and open `http://<your-computer-ip>:3000`.

To see a match, keep liking: 12 of the 34 seeded profiles have already liked you.

## What's inside

| Part | Choice |
|---|---|
| Frontend | React, mobile-first, plain CSS, pointer events for dragging |
| Backend | Node.js with Express |
| Data | SQLite through `node:sqlite` |
| Build | esbuild |
| Tests | `node:test` |

```
client/   React app (Home tab is intentionally blank)
server/   app.js (routes), discover.js (rules), db.js (schema and seed)
test/     logic tests and HTTP tests
```

## API

| Request | Response |
|---|---|
| `GET /feed` | `{ "profiles": [...] }`: everyone you have not swiped on |
| `POST /swipe` with `{ "profileId": 2, "action": "like" }` | `{ "profileId": 2, "action": "like", "matched": true }` |
| `GET /matches` | `{ "matches": [...] }`: mutual likes, newest first |

`action` is `like` or `pass`. Errors: `400` invalid input, `404` unknown profile, `409` trying to change an earlier decision, `413` body too large.

## Privacy decisions

The rule is that nobody's like is revealed unless it is mutual. Hiding it in the UI is not enough, so it is enforced on the server.

- **The feed never reads incoming likes.** It selects an explicit list of public columns, so a new private column cannot leak by accident.
- **Order gives nothing away.** The feed uses a fixed shuffle based only on profile id. A test checks the feed is identical with and without incoming likes.
- **A pass reveals nothing.** The response is the same whether or not that person liked you.
- **A match is the only signal.** It is returned only after you like someone who already liked you.
- **Seed data stays on the server.** The browser bundle does not import it, and only `public/` is served as static files.
- **No third-party photo service.** Placeholder images are generated locally.
- **API responses are not cached** (`Cache-Control: no-store`).

## Other decisions

- **Matches are derived, not stored.** They are a join of two `like` rows, so the two can't get out of sync.
- **The first swipe is final.** Repeating the same swipe returns the same answer, which makes retries safe. The opposite swipe is rejected. The primary key on `(swiper_id, target_id)` prevents duplicates.
- **A card is removed only after the server saves the swipe.** If saving fails, the card slides back.

## Limitations and next steps

- There is one hard-coded user and no authentication. In a real product the user id must come from a verified session.
- Someone could like every profile to find out who likes them. A daily like limit would reduce this.
- The feed returns all remaining profiles at once. A larger dataset needs pagination.
- If the match response is lost and the app is reloaded, the match appears under Matches but the match screen is not shown again.
- A public repo exposes the mock "who liked you" list in the seed file. Real data would never live in source code.
