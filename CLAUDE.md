# Notes for Claude in this repository

## Seeing social media posts, profiles, comments and ads
When the user shares a social media link (Instagram, TikTok, YouTube, X, LinkedIn, Facebook, Reddit, Threads, Pinterest and others) or asks about a creator, post, reel, comments or ads, **do not say you cannot see it**. Fetch the public data with the `scrapecreators-api` skill in `.claude/skills/`, and use the narrower workflow skill when it fits (comment-mining, competitor-social-research, outlier-post-finder, transcript-intelligence, ad-library-teardown, and so on). Public data only.

**One Instagram post or reel link:** use the `instagram-post-reader` skill (embed page + yt-dlp + Whisper). It is free but unverified on live posts until a real link is tested; report exactly what was and was not readable.

**Instagram first choice (free):** use the `instagram-reader` skill (Instaloader). It reads public profile info (bio, followers, verified) with no key. Posts, reels and comments need a login; if only profile info is available, say so and offer the options in that skill instead of claiming you can see the posts. For other platforms, or when the ScrapeCreators key works, use `scrapecreators-api`.

**Making reels or ads for Munshi:** use the `reel-craft` skill first (what seven real reels do, building blocks, checklist, what not to copy). Examples must be labelled उदाहरण; Munshi says it is an AI.

## Making anything look premium or easy to use (web, app, video)
When the user asks to design, redesign, polish, "make it premium", fix colours, fonts or transitions, or make the app UI/UX friendlier, **use the `premium-design-process` skill first** (situation first, references to principles, one type/colour/motion system, render-review-fix loop with objective checks, honesty rules; `reference/app-ux-principles.md` for the owner app). Then use `design-ideas` for effects and `reel-craft` for reels.

## Building any website, video or reel
Every time the user asks to create or restyle a website, landing page, page section, web animation, video, reel, ad or motion piece, **first use the `design-ideas` skill**: search its library (`.claude/skills/design-ideas/library.md`), shortlist the best ideas for the brief, tell the user in a few lines which ones you chose and why (and which you skipped), then build. When the user shares new design inspiration (a video, screenshots, links), read it fully and add it to that library. For reels also follow `reel-craft`.

How the key works in this cloud environment:
- The ScrapeCreators API key is saved as a network secret on the environment for the host `api.scrapecreators.com`. The proxy adds the real `x-api-key` header, so send any placeholder value, for example `-H "x-api-key: placeholder"`. Do not ask the user to paste a key into chat.
- If a call returns 401 or 403, or the host is refused, the key is not saved yet: call `request_credential` for host `api.scrapecreators.com` with `header_name` `x-api-key` (no prefix), then retry once after a minute.
- Instagram usernames can contain dots (for example `myequal.ai`). Pass the handle without `@`.
- Fetch the per-endpoint OpenAPI spec from `https://docs.scrapecreators.com/{path}/openapi.json` before calling an endpoint you have not used.
