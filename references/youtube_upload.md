# YouTube metadata and upload

## One-time setup (the channel owner does this; about 10 minutes)
1. https://console.cloud.google.com → create a project (any name).
2. "APIs & Services" → "Library" → **YouTube Data API v3** → Enable.
3. "OAuth consent screen" (Google Auth Platform) → External → app name, your email → add yourself under **Test users**.
4. "Credentials" → Create credentials → **OAuth client ID** → type **Desktop app** → Download JSON.
5. Save it as `~/.config/cartoon-shorts-kit/client_secret.json` (outside the project; never commit it).
6. `.venv/bin/python scripts/youtube_upload.py --auth` → a browser opens → sign in with the channel's Google account → Allow.
   **One Google account with several channels:** the browser asks which channel; pick the one in `youtube.json`
   (`"channel": "@plottwist2407"`). `--whoami` shows the signed-in channel; an upload to any other channel is refused.
   The token is saved to `~/.config/cartoon-shorts-kit/youtube_token.json` (mode 600). Delete it to sign out.
   While the consent screen is in "Testing", the sign-in lasts 7 days; publish the consent screen (no review needed for
   your own use) to keep it.

## Limits worth knowing
- **Unverified API projects:** Google locks videos uploaded by an API project that has not passed its compliance audit
  to **private**. Make them public in YouTube Studio, or request the audit (YouTube API Services audit form) to lift it.
- Quota: 10,000 units a day by default; one upload costs about 1,600, so about 6 uploads a day.
- A vertical video ≤ 3 minutes becomes a Short automatically; `#Shorts` in the description helps.
- The Shorts thumbnail is picked in the YouTube app, not by the API; `thumb_text` is the words for an in-video first frame.

## Every video
1. `shorts/<name>/youtube.json` written with `/yt-package` + `/yt-seo`.
2. `python3 scripts/youtube_meta.py <name>` → OK.
3. `.venv/bin/python scripts/youtube_upload.py <name>` → dry run, shown to the user.
4. After the user says yes: `... youtube_upload.py <name> --yes` (`--privacy unlisted|public`, `--publish-at 2026-12-20T15:00:00Z`).
