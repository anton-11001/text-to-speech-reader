# Android prototype plan

Build in order after T2. Paths below are relative to `src/app/` for routes and `src/lib/` for shared logic. Update `package.json` and `package-lock.json` with `npx.cmd expo install` as needed. Run `npm.cmd run check` and `git diff --check` after each ticket. Require clean static checks and independent review. The outcomes below remain unverified on devices, including locked execution and media controls. No new tests or custom native code.

## [T3](T3.md) Local library

`_layout.tsx`, `index.tsx`, `player.tsx`, `settings.tsx`, `library.ts`. Wire three routes. Pick TXT/PDF, copy to durable storage by unique ID, then insert SQLite metadata. Cancellation changes nothing. Roll back failed copies. List title, type, size and state. Rename preserves identity.

## [T4](T4.md) Preview

`index.tsx`, `extract.ts`. Imported → extracting → preview or retry. Read TXT in chunks and PDFs pagewise with expo-pdf-text-extract. Preserve ordered paragraphs across boundaries. Preview the opening text. Reject empty or partial results before generation.

## [T5](T5.md) Voices

`settings.tsx`, `index.tsx`, `voices.ts`, `library.ts`. Refresh installed offline voices on return. Persist language and voice defaults separately from book overrides. Only explicit Generate with valid text and voice captures a request. Missing voices require reselection.

## [T6](T6.md) Conversion

`conversion.ts`, `library.ts`, `index.tsx`. Split safely at paragraphs or shorter boundaries. Synthesize AAC with expo-tts-file, verify durable segments, checkpoint durations and offsets. Resume compatible work at the first gap. Publish only complete recordings. Reject stale writes and report errors.

## [T7](T7.md) Queue

`queue.ts`, `conversion.ts`, `_layout.tsx`, `index.tsx`. Persist unique FIFO requests. Recover interrupted work first. One worker advances after success, failure or cancellation. Retry requeues once. Cancel invalidates the attempt and removes unfinished audio while retaining the book.

## [T8](T8.md) Player

`player.tsx`, `index.tsx`, `playback.ts`, `library.ts`. Play ready books via expo-audio. Save position periodically and on pause, seek, switch or background. Clamp seeks across segments, apply global speed, stop at completion and allow replay. Ignore stale callbacks. Missing audio offers regeneration.

## [T9](T9.md) Background audio

Project `app.json`, `_layout.tsx`, `playback.ts`. Configure one background session with current metadata, play/pause and 15-second jumps across segments where supported. Clear stale controls, respect interruptions and isolate generation. Report unsupported controls explicitly.

## [T10](T10.md) Storage

`settings.tsx`, `index.tsx`, `library.ts`, `queue.ts`, `playback.ts`. Count documents and all recordings. Confirm before invalidating affected work and stopping affected playback. Remove audio to reset progress or delete the entire app copy. Preserve originals and unrelated books. Resume interrupted cleanup and offer retry.
