---
name: TTS narration
description: How the audiobook narrator works — sentence chaining, highlighting, no paid API.
---

## Rule
Text-to-speech uses the browser's built-in `SpeechSynthesis` API — no paid API key required. The `StoryNarrator` component chains one `SpeechSynthesisUtterance` per sentence (rather than one for the whole text) to get per-sentence `onstart` callbacks for highlight tracking.

**Why:** A single long utterance only fires `onboundary` events (unreliable cross-browser). Sentence chaining gives reliable `onstart` per sentence, enabling amber highlight of the current sentence in the reader.

## Key files
- `artifacts/dreamtale/src/components/StoryNarrator.tsx` — full narrator UI
- `artifacts/dreamtale/src/pages/StoryReader.tsx` — integrates StoryNarrator; passes `onSentenceChange` for auto-page-turn and highlight rendering

## How to apply
- Cancel (`window.speechSynthesis.cancel()`) before any new narration to prevent double-playback.
- Sentence split regex: `/(?<=[.!?])\s+/` — lookbehind on sentence-ending punctuation.
- Voice lists: voices loaded via `onvoiceschanged` event (needed because Chrome loads voices async).
- If adding language support: filter voices by `voice.lang` prefix (e.g. `hi` for Hindi).
