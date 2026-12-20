# M7 — Hardening, migrations, and iOS parity

Status: **Planned**  
Depends on: [M4](04-epub-pdf-import.md), [M5](05-background-playback.md), [M6](06-voices-settings-offline.md)

## Outcome

Prove that the complete offline audiobook workflow survives large documents, low storage, corruption, process/device restarts, and application updates. Implement the iOS synthesis adapter behind the existing shared contract and obtain real macOS/device evidence before declaring parity.

## Scope

- Full reliability matrix for storage exhaustion, missing/corrupt files, process death, device restart, engine removal, and application update.
- Performance and memory validation with documents of 400 or more pages and large chunk queues.
- Migration testing from every released schema version and representative prior app data.
- Filesystem/database reconciliation with safe repair and user-visible reporting.
- iOS local Expo module implementation using `AVSpeechSynthesizer.write()`.
- iOS voice discovery, file validation, generation lifecycle, background playback, media controls, and offline scenarios.
- Release-readiness evidence for privacy, licensing, dependency compatibility, and data preservation.

Excluded: cloud backup/sync, OCR, DRM, accounts, analytics, monetization, social features, and any unsupported promise of uninterrupted background synthesis.

## Reliability rules

- Repair prefers preserving valid user data over automatically deleting ambiguous files.
- A missing/corrupt audio file invalidates only the affected chunk and never the source document or unrelated completed chunks.
- Schema migrations run before feature services and are transactional where SQLite permits.
- Application updates never regenerate valid audio solely because code or schema versions changed.
- Storage checks reserve headroom and fail before beginning work that cannot be safely completed.
- Diagnostic information stays local, excludes document text by default, and is never transmitted automatically.

## iOS adapter contract

Implement the same platform-neutral `TtsService` contract established on Android:

- enumerate voices and locales;
- report platform input constraints where available;
- synthesize one chunk to a managed temporary file with `AVSpeechSynthesizer.write()`;
- provide completion, cancellation, and structured failure results;
- release native resources and audio buffers;
- never couple playback availability to synthesizer initialization.

If iOS output format or callback behavior requires platform-specific handling, keep it inside the native adapter or storage validator rather than branching shared generation logic.

## Implementation tasks

- [ ] Build a deterministic reliability test matrix covering every README device-level scenario.
- [ ] Add large TXT, EPUB, and PDF fixtures or generators that do not commit copyrighted book content.
- [ ] Profile import, chunking, generation orchestration, library queries, and playback queue memory/latency.
- [ ] Add storage preflight, ongoing headroom checks, and recovery UX.
- [ ] Implement safe reconciliation and explicit repair/regeneration actions for missing/corrupt chunks.
- [ ] Test forward migrations from every released schema snapshot with preserved documents, audio paths, settings, and playback state.
- [ ] Obtain macOS/Xcode access and record toolchain/device versions.
- [ ] Implement and unit/integration test the Swift synthesis adapter.
- [ ] Run the complete iOS offline, interruption, background playback, voice-removal, and restart matrix on simulator and physical device where required.
- [ ] Perform final dependency/license/privacy review and update third-party notices.
- [ ] Run every root README acceptance criterion on a release-like Android build and all applicable criteria on iOS.

## Validation

- A 400+ page document imports and generates incrementally without excessive memory use or blocking playback.
- Killing the app at each generation boundary preserves completed work and resumes correctly.
- Device restart and application update preserve documents, audio, settings, and positions.
- Missing/corrupt files are isolated, reported, and repairable without damaging valid data.
- Insufficient storage never marks incomplete output complete and leaves no unmanaged large temporary files.
- Database migrations preserve all documented user data across supported versions.
- Android and iOS existing audio remains playable with no TTS engine or network.
- iOS synthesis and playback evidence comes from macOS/Xcode; Windows-only type checking is not counted as native verification.
- All ten root acceptance criteria pass on Android; applicable cross-platform criteria pass on iOS.

## Release gate

Do not call the application release-ready until:

- every milestone is complete with recorded evidence;
- all automated and device checks are green;
- no high/critical dependency vulnerability is accepted without a documented risk decision;
- privacy and offline claims match observed behavior;
- upgrade and rollback procedures preserve local data;
- licenses and third-party notices are current;
- known platform limitations are documented for users.

## Stop and re-plan when

- A migration can lose or orphan previously generated audio.
- iOS cannot meet the shared contract without changing cross-platform behavior or persistent formats.
- performance targets require a new native parser, audio conversion pipeline, or schema architecture.
- release requirements would introduce telemetry, cloud processing, or paid services contrary to the product definition.
