# M0 — Foundation

Status: **In progress**
Depends on: none  
Unlocks: every feature milestone

## Outcome

Establish a reproducible Android development environment and the smallest durable application architecture needed by later vertical slices. This milestone does not implement document import, speech generation, or playback.

## Scope

- Use the standard Expo Go workflow for shared JavaScript development. Install JDK 17, Android Studio,
  Android SDK/platform tools, and a device only when native Android TTS work begins.
- Make the existing TypeScript, ESLint, Jest, Expo dependency, and Expo Doctor checks green.
- Approve stable Android and iOS application identifiers before the first native generation.
- Establish module ownership, typed service seams, SQLite migrations, and persistent filesystem conventions.
- Add a local Expo module shell for native synthesis without implementing TTS behavior.

Excluded: product screens beyond a minimal smoke route, document parsing, synthesis, generation queues, audio playback, EAS, deployment, and cloud services.

## Architecture baseline

Use these ownership boundaries; exact filenames may follow existing Expo conventions:

- `src/domain/`: platform-free entities, state types, hashes, and validation rules.
- `src/services/document/`: import, extraction, normalization, and chunking.
- `src/services/generation/`: orchestration and generation state transitions.
- `src/services/playback/`: queue and playback contract, independent from TTS.
- `src/storage/`: SQLite migrations, repositories, filesystem paths, and reconciliation.
- `src/features/`: UI-facing feature composition; routes remain thin.
- `src/components/ui/`: app-owned, business-agnostic UI contracts backed by Expo UI.
- `src/bootstrap/`: dependency construction and React providers when composition is required.
- `modules/tts-synthesis/`: Kotlin/Swift native synthesis adapters exposed through TypeScript.

Dependency direction is `routes -> features -> service contracts/domain`. Storage, filesystem, and
native adapters are composed behind services. ESLint rejects routes or features that reach directly
into storage/native code, domain code that imports higher layers, and direct Expo UI imports outside
`src/components/ui`.

## UI baseline

- Prefer universal `@expo/ui` controls.
- Use platform-specific adapters only when Material and SwiftUI behavior differs meaningfully.
- Keep all Expo UI imports behind app-owned components so features share stable props and tests.
- Use React Native for navigation shells, safe areas, virtualization, and unsupported primitives.
- Allow platform-adaptive appearance; require consistent behavior and accessibility semantics.
- Add a shared primitive only when the active milestone needs it, and extract other shared code only
  after two real consumers establish a stable seam.

Web may smoke-render for development but is not a product platform or acceptance target.

## Quality baseline

- Strict, type-aware ESLint and stronger TypeScript checks run with zero warnings.
- Prettier runs as an independent formatting check.
- Architectural import zones enforce ownership without a separate framework.
- `verify:fast` runs typecheck, lint, formatting, and Jest; `verify` adds Expo dependency checking and
  Expo Doctor.
- GitHub Actions runs `verify` on Ubuntu and Windows. Repository branch protection should require
  both jobs when configured separately in GitHub.
- Do not gate arbitrary global coverage, complexity, or duplication percentages. Each behavior must
  have proportional tests, and semantic duplication is reviewed during code review.

Initial service contracts must express capabilities without leaking SQLite rows, Expo APIs, Kotlin classes, or Swift classes to callers:

- `DocumentService`: import a local URI, extract normalized text incrementally, and produce ordered chunks.
- `TtsService`: list voices, report maximum input length, and synthesize one chunk to a caller-provided temporary path.
- `GenerationService`: enqueue, cancel, retry, resume, and observe document generation.
- `PlaybackService`: load a document queue, play/pause/seek, change rate, and observe playback state.
- Storage repositories: transact documents, chunks, playback state, settings, and schema migrations.

Only define methods required by the next milestone; do not create speculative implementations.

## Persistence conventions

- SQLite owns metadata and state; the application filesystem owns source files and audio.
- Store relative managed paths in SQLite, never device-specific absolute paths.
- Use stable generated identifiers rather than titles or source paths as primary keys.
- Write synthesis output to a unique temporary file, validate it, atomically promote it to its final managed path, then mark the chunk complete in a transaction.
- Keep schema changes versioned and forward-only. Migration tests start with the first schema.
- Use foreign keys and uniqueness constraints to prevent orphan chunks and duplicate `(documentId, sequenceIndex)` records.

The initial schema implements the README's `Document`, `Audio Chunk`, `Playback State`, and `Application Settings` models. Add fields only when a milestone requires them and documents their migration.

## Implementation tasks

- [x] Enforce formatting, typed linting, zero warnings, dependency directions, and cross-platform CI.
- [x] Establish the first app-owned Expo UI wrappers and their contract tests.

- [ ] Verify the standard Expo Go workflow before native integration begins.
- [x] Approve and configure permanent reverse-domain application identifiers; do not accept an anonymous/generated identifier for a distributable build.
- [x] Resolve the Windows native resolver prerequisite and make lint and Jest execute successfully without a project-local package workaround.
- [x] Run the existing environment contract test and all repository verification commands.
- [x] Create the domain/service/storage/feature boundaries and dependency-direction rules.
- [x] Select and install Expo-supported SQLite, filesystem, and document-picker packages using current SDK 58 documentation.
- [x] Implement migration runner version 1 and repository integration-test infrastructure.
- [x] Define managed source, temporary audio, and completed audio directory conventions.
- [x] Scaffold the local `tts-synthesis` Expo module for Android and iOS with a typed but unimplemented interface.
- [x] Generate and launch an Android development build; record the emulator/device and tool versions.

## Validation

- Fresh dependency installation from the lockfile succeeds.
- All static and unit checks in the global definition of done pass.
- Migration version 1 creates the expected tables, indexes, foreign keys, and uniqueness constraints in an empty database.
- Migration tests are repeatable and leave an already-current database unchanged.
- Filesystem tests prove managed paths cannot escape the application data root.
- The local module autolinks and the Android development build launches.
- Calling an unimplemented native capability returns a typed, explicit unsupported error rather than crashing.

## Acceptance evidence

- A recorded green verification run.
- Android build and launch evidence from a development client.
- Schema and storage-layout documentation matching the implemented migration.
- No EAS configuration, remote service, credential, or product feature added.

## Implementation evidence — 2026-12-21

- Configured `com.krava.texttospeechreader` as both the Android package and iOS bundle identifier.
- Installed Microsoft OpenJDK 17.0.21.1, Android SDK platform 37, Build-Tools 37.0.0,
  NDK 27.1.12297006, and CMake 3.31.6 with Ninja 1.12.1.
- Built the SDK 58 Android development client with Gradle 9.4.1 for the
  `Pixel_10_Pro` Android 17 x86_64 emulator.
- Confirmed Expo autolinked `tts-synthesis` 0.1.0, installed
  `com.krava.texttospeechreader` version 1.0.0, bundled 1,907 JavaScript modules, and
  launched the Library screen with no fatal Android or React Native runtime errors.
- The generated `android/` tree, APK, module build output, and screenshots remain ignored build
  artifacts. The installed app contains a fresh, empty library and no generated audio.
- Windows requires the machine-local `%USERPROFILE%\.gradle\gradle.properties` setting
  `android.cmakeVersion=3.31.6` because the default CMake 3.22.1 bundles a Ninja version that
  cannot build the project's long native object paths.
- Remaining M0 evidence: Expo Go smoke verification, a fresh lockfile installation, and an
  exercised call to the native module's explicit unsupported response. iOS native verification
  remains deferred to macOS/Xcode.

## Stop and re-plan when

- A required dependency is incompatible with Expo SDK 58 or the New Architecture.
- A package requires cloud processing or stores application data outside the managed local boundary.
- The chosen application identifier or storage layout must change after data-bearing builds exist.
