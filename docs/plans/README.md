# Text-to-Speech Reader implementation roadmap

Status: **Planned**  
Source of truth: [`README.md`](../../README.md)  
Primary platform: Android  
Secondary platform: iOS, with native verification deferred until macOS/Xcode is available

## Purpose

This roadmap turns the product requirements into dependency-ordered vertical milestones. Each milestone must leave the repository in a working, independently verifiable state. A later milestone may refine an earlier implementation, but it must preserve completed audio, local data, and public service contracts unless its plan explicitly defines a migration.

## Delivery order

| ID  | Milestone                                                         | User-visible result                                                              | Depends on |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------- |
| M0  | [Foundation](00-foundation.md)                                    | A green, buildable Android project with durable storage and stable service seams | None       |
| M1  | [TXT audiobook](01-txt-audiobook.md)                              | A TXT document becomes a persistent, foreground-playable audiobook               | M0         |
| M2  | [Generation recovery](02-generation-recovery.md)                  | Generation can cancel, retry, resume, and survive process death                  | M1         |
| M3  | [Document library](03-document-library.md)                        | Multiple books can be managed and resumed independently                          | M2         |
| M4  | [EPUB and PDF import](04-epub-pdf-import.md)                      | EPUB and text-based PDF files join the same generation pipeline                  | M3         |
| M5  | [Background playback](05-background-playback.md)                  | Audiobooks continue with the screen locked and respond to media controls         | M3         |
| M6  | [Voices, settings, and offline UX](06-voices-settings-offline.md) | Users can choose installed voices and understand offline availability            | M2, M3     |
| M7  | [Hardening and iOS](07-hardening-ios.md)                          | Large-library, migration, storage, crash, and iOS parity risks are verified      | M4, M5, M6 |

M4, M5, and M6 may proceed independently after their listed prerequisites. M7 begins only after all three are complete.

## Global implementation rules

- Keep UI, document processing, synthesis, generation orchestration, playback, and storage behind separate boundaries.
- Treat generated audio as persistent application data, never as cache.
- Persist completion only after the audio file and its metadata have both been validated.
- Make repeated generation requests idempotent and never regenerate a valid completed chunk implicitly.
- Keep playback independent from document extraction and the TTS engine.
- Process large inputs and audio queues incrementally; never load a full book or audiobook into memory.
- Use `npx expo install` for Expo/React Native dependencies and validate current primary documentation before selecting a native library.
- Do not add a backend, accounts, cloud processing, paid APIs, analytics, telemetry, or runtime AI.
- Do not report iOS native behavior as verified without macOS/Xcode evidence.

## Global definition of done

A milestone is complete only when:

1. Every required task and acceptance criterion in its document has evidence.
2. `npm.cmd run verify` passes, covering typecheck, zero-warning lint, formatting, Jest, Expo
   dependency compatibility, and Expo Doctor.
3. Relevant Android device or emulator scenarios pass using a development build.
4. Database migrations and filesystem effects are tested when persistence changes.
5. Interrupted or failed operations leave recoverable state and no orphaned temporary files.
6. The milestone document records dependency versions, deviations, residual risks, and verification results.
7. A requirements review confirms that no out-of-scope or cloud behavior was introduced.
8. GitHub quality jobs pass on Ubuntu and Windows. Native milestone evidence remains separate from
   these static CI jobs.

## Requirements coverage

| README area                                                          | Owning milestone(s)             |
| -------------------------------------------------------------------- | ------------------------------- |
| Core principles, privacy, and offline operation                      | M0, enforced by every milestone |
| TXT import and text normalization                                    | M1                              |
| Chunking and native Android synthesis                                | M1                              |
| Cancellation, retry, resume, and restart recovery                    | M2                              |
| Multiple documents, rename, deletion, switching, per-book progress   | M3                              |
| EPUB and text-based PDF extraction                                   | M4                              |
| Continuous playback, seeking, speed, background and media controls   | M1, M5                          |
| Languages, voices, defaults, and offline voice status                | M6                              |
| SQLite migrations and filesystem reconciliation                      | M0, M2, M7                      |
| Large documents, insufficient storage, corruption, and update safety | M7                              |
| iOS `AVSpeechSynthesizer.write()` parity                             | M7                              |

All ten product acceptance criteria in the root README are assigned to explicit checks in the milestone documents.

## Change control and handoff

- Update a milestone status from **Planned** to **In progress**, **Blocked**, or **Complete** as work advances.
- Record material discoveries in the affected milestone. If they change user behavior, persistence compatibility, scope, or a public service interface, stop and obtain approval for a versioned plan update.
- At handoff, record the last completed task, exact verification commands, observed results, changed interfaces, database version, generated-file state, and the next safe task.
- Dependency validation failures are blockers, not permission to substitute a cloud or paid service.
