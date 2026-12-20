# M6 — Voices, settings, and offline UX

Status: **Planned**  
Depends on: [M2](02-generation-recovery.md), [M3](03-document-library.md)  
May run alongside: M4 and M5

## Outcome

Users can inspect installed system voices, understand which voices work offline, choose a language/voice for each document, and set sensible defaults without risking playback of existing recordings.

## Scope

- Dynamically enumerate system languages and voices through the native module.
- Report stable voice ID, locale/language, display label, quality metadata when available, and whether a network connection is required.
- Select a supported language and one preferred/default voice per language.
- Store document language/voice selection separately from generated chunk metadata.
- Default playback speed and per-document persisted speed.
- Clear errors and guidance for missing engines, missing language data, network-required voices, and unavailable offline packages.
- Settings storage usage display and links/instructions for system voice installation where platform APIs allow.

Excluded: hardcoded language lists, premium voices, voice cloning, accent marketplace, cloud TTS, and automatic downloads without user action.

## Selection and compatibility rules

- Existing audio remains playable regardless of current voice availability.
- A voice preference affects only future generation unless the user explicitly requests regeneration.
- Store the actual voice ID used on every completed chunk for provenance.
- If a preferred voice disappears, preserve the preference, show it as unavailable, and require a user-visible fallback decision before new generation.
- Prefer installed voices where `isNetworkConnectionRequired()` is false. Never label a voice offline-capable solely because the device is currently online.
- Avoid assuming locale support from string matching; use native availability results.

## Implementation tasks

- [ ] Extend the native TTS contract with voice enumeration and language-availability results.
- [ ] Normalize native voice data into platform-neutral domain types without discarding the native stable ID.
- [ ] Add settings persistence and migration for defaults and preferred voice per language.
- [ ] Add document language/voice selection before generation begins.
- [ ] Implement fallback/unavailable states without mutating already completed chunks.
- [ ] Add settings UI for playback speed, voices, and managed storage usage.
- [ ] Add offline/network-required labels and actionable system-package guidance.
- [ ] Prevent generation when the selected voice is unavailable while leaving playback and library actions enabled.
- [ ] Test changes to defaults, document overrides, removed voices, and explicit regeneration.

## Validation

- The UI lists native-discovered voices without a hardcoded language catalog.
- Airplane-mode generation succeeds with an installed offline voice and fails clearly for a network-required voice.
- Removing/changing the TTS engine does not affect existing playback.
- Changing voice or language does not silently regenerate completed audio.
- Preferred voices and default speed survive restart and migration.
- Each completed chunk records the voice actually used.
- Root acceptance criteria 1, 4, 7, and 9 pass with voice availability changes.

## Stop and re-plan when

- A native engine does not provide stable voice identifiers or reliable network-required metadata; document the platform limitation instead of fabricating certainty.
- Voice installation requires an undocumented/private API.
- Settings changes would make existing generated audio unreachable or appear invalid.
