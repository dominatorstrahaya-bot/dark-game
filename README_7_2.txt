DARK GAME 7.2 — MOBILE EDITION

This build reshapes the existing DARK GAME 7.1 project into a phone-first Telegram Mini App layout.

Changes:
- Phone-width app frame (480px max) with responsive full-width behavior on phones.
- Compact sticky header with player identity and currency.
- Mobile home hierarchy inspired by the supplied Mortis screenshots: player bar, event banner, leaderboard mini-cards, two-column PVP/RAID/CASES/SLOTS cards, recent shortcuts.
- Floating translucent bottom navigation with safe-area support.
- More compact layouts for profile, shop, inventory, cases, clan, tasks and other sections.
- Telegram WebApp expand, fullscreen request (where supported), background/header colors, and disabled vertical swipes (where supported).
- Existing local demo logic and assets retained.

Install:
1. Back up your current DARK_GAME folder.
2. Extract this archive.
3. Copy index.html, styles.css, app.js and assets into your working DARK_GAME folder.
4. Keep server.js, bot.js, package.json and node_modules unchanged.
5. Restart `node server.js`.
6. Open the Mini App from Telegram on a phone to test the real viewport and safe areas.

Important:
This is a mobile UI adaptation of the existing front end. PVP, RAID, clan and economy remain local demo mechanics until a backend/database and Telegram user authentication are connected.
