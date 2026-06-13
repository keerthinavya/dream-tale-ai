---
name: Gemini story engine
description: How AI story generation works — Gemini 1.5 Flash, prompt structure, key files.
---

## Rule
Story generation uses Google Gemini 1.5 Flash via `@google/generative-ai`. The GEMINI_API_KEY is read from `process.env` at runtime; the client is lazily initialised so the server starts even when the key is absent (logs a warning).

**Why:** OpenAI requires an account upgrade that wasn't available. Gemini 1.5 Flash is fast, affordable, and produces high-quality creative text with no account upgrade needed for the free tier.

## Key files
- `artifacts/api-server/src/lib/gemini.ts` — `generateStoryWithGemini()` and `continueStoryWithGemini()`
- `artifacts/api-server/src/routes/stories.ts` — calls Gemini; returns 502 with a clear error if generation fails

## Prompt structure
- Title extracted from `TITLE: ...` on the first line of Gemini's output
- Creativity maps directly to Gemini's `temperature` (clamped 0.1–1.0)
- Universe-specific context strings live in `UNIVERSE_CONTEXT` map in gemini.ts
- Word targets: short=300, medium=700, long=1200

## How to apply
- Never import `storyEngine.ts` — it was deleted; Gemini is the only story source.
- If Gemini fails, the route returns HTTP 502 (not a silent fallback); show the user a clear error.
- Always run `pnpm run typecheck:libs` before leaf artifact typechecks if db schema changes.
