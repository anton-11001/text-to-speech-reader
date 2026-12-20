# Text-to-Speech Reader

A free, offline-first mobile application for converting text documents and books into audiobooks using native text-to-speech engines.

The application prioritizes simplicity, reliable offline playback, persistent audio storage, and seamless switching between books without repeated text processing or audio generation.

Implementation is organized as dependency-ordered vertical milestones in the [implementation roadmap](docs/plans/README.md).

## Core Principles

- No paid APIs or subscriptions.
- No backend or server infrastructure.
- No cloud storage or synchronization.
- All data and generated audio are stored locally.
- Audio generation and playback are independent processes.
- Previously generated audio remains playable without an internet connection or an available TTS engine.
- Simplicity and reliability take priority over feature quantity.

## Supported Languages

- Dynamically discover languages and voices available through the system TTS engine.
- Allow users to select any available language.
- Indicate whether the selected voice supports offline generation.
- Avoid hardcoding language lists.

The application uses system-provided TTS voices. Voice availability and quality depend on the operating system, installed TTS engine, and downloaded voice packages.

A single default voice per language is sufficient. Extensive voice customization and accent selection are outside the project scope.

## Technology Stack

- **React Native** — mobile application framework.
- **TypeScript** — application logic with strict type checking.
- **Expo UI** — native, platform-adaptive UI primitives behind app-owned components.
- **SQLite** — persistent local database.
- **Native filesystem** — persistent document and audio storage.
- **Android TextToSpeech API** — speech synthesis.
- **iOS AVSpeechSynthesizer API** — speech synthesis on iOS.
- **React Native Track Player or an equivalent library** — local audio playback and background playback.

Android is the primary target platform. Platform-specific functionality is isolated from shared application logic.

Dependencies use stable, maintained versions compatible with the selected React Native version. All runtime dependencies must support operation without paid services.

## Functional Requirements

### Document Library

The document library provides access to imported books and text documents.

- Import documents from the device filesystem.
- Support TXT, EPUB, and text-based PDF documents.
- Extract and store document text locally.
- Assign a supported language to each document.
- Display audio generation progress.
- Display listening progress.
- Rename and delete documents.
- Switch between documents without repeated processing.
- Restore the last playback position independently for each document.

Documents containing hundreds of pages must be supported without loading their entire generated audio into memory.

### Audio Generation

Audio generation converts document text into persistent audio files.

The generation process follows these principles:

1. Extract text from the imported document.
2. Normalize the extracted text while preserving punctuation and paragraph boundaries.
3. Split the text into ordered chunks that respect the TTS engine's input limitations.
4. Generate audio for each chunk independently.
5. Validate and save generated audio to persistent local storage.
6. Record generation progress in SQLite.
7. Make completed audio chunks available for playback.
8. Continue processing remaining chunks.

Chunk boundaries should preferably follow chapters, paragraphs, or sentences to avoid unnatural interruptions.

Audio is generated at a normal speech rate. Playback speed is controlled independently by the audio player.

Generation supports:

- Progress tracking.
- Cancellation.
- Resuming interrupted generation.
- Retrying failed chunks.
- Recovery after application termination.
- Playback of completed chunks before the entire document is processed.
- Clear error reporting when synthesis fails.

Completed chunks must not be regenerated when resuming an interrupted generation process.

### Native Text-to-Speech

On Android, speech synthesis uses `TextToSpeech.synthesizeToFile()` rather than real-time `speak()` calls.

The native integration must:

- Wait for successful TTS engine initialization.
- Discover available voices.
- Validate language availability.
- Prefer installed offline voices.
- Check network requirements using `Voice.isNetworkConnectionRequired()`.
- Respect `TextToSpeech.getMaxSpeechInputLength()`.
- Track synthesis completion and errors using `UtteranceProgressListener`.
- Release native resources when they are no longer required.

A successful synthesis request does not necessarily indicate that audio generation has completed. Audio files are marked as available only after successful completion and validation.

On iOS, audio generation uses `AVSpeechSynthesizer.write()` through the native integration.

Missing voices or unavailable TTS engines must not prevent playback of existing recordings.

### Persistent Audio Storage

Generated audio is treated as permanent application data rather than disposable cache data.

- Store audio in the application-specific persistent filesystem.
- Never store completed recordings exclusively in temporary or cache directories.
- Use compressed audio formats where practical to minimize storage consumption.
- Maintain the correct playback order of audio chunks.
- Use stable document and chunk identifiers.
- Store audio metadata and relative file paths in SQLite.
- Validate generated files before marking them as complete.
- Remove incomplete temporary files after failed generation.

Existing audio must not be regenerated when:

- Opening a previously processed document.
- Switching between documents.
- Restarting the application.
- Restarting the device.
- Changing playback speed.
- Losing internet connectivity.
- Changing or removing the system TTS engine.
- Updating the application.

Regeneration occurs only when explicitly requested, when relevant source content changes, or when required audio files are missing or corrupted.

### Audio Playback

Playback operates directly on locally stored audio files without invoking the TTS engine.

The audio player supports:

- Play and pause.
- Seeking forward and backward.
- Adjustable playback speed.
- Pitch preservation when changing playback speed.
- Playback progress and duration.
- Automatic transitions between audio chunks.
- Background playback.
- Playback with the screen locked.
- Lock-screen media controls.
- Notification media controls.
- Bluetooth and headphone media controls.
- Audio interruption handling.
- Independent playback position for each document.

Audio chunks are presented as a continuous audiobook rather than separate recordings.

Switching between previously generated audiobooks must be immediate and must not trigger document extraction or speech synthesis.

Playback must not depend on internet connectivity, voice availability, or TTS engine initialization.

### Playback Progress

Each document maintains its own playback state.

The application persists:

- Current audio chunk.
- Position within the current chunk.
- Total listening progress.
- Playback speed.
- Last playback timestamp.

Playback progress is saved periodically and during pause, document switching, seeking, and application lifecycle transitions.

Returning to a document restores its previous listening position.

### Offline Functionality

Offline operation is a fundamental application requirement.

Without an internet connection, the application supports:

- Opening the document library.
- Importing local documents.
- Playing previously generated audio.
- Switching between books.
- Seeking and changing playback speed.
- Saving and restoring playback progress.
- Deleting documents and recordings.
- Generating new audio when a compatible offline voice is available.

If speech synthesis requires an unavailable voice or internet connection, the application displays an appropriate error without affecting existing recordings.

Internet connectivity may be required to install system voice packages, but it must never be required to access previously generated audio.

## Architecture

The application separates presentation, document processing, speech synthesis, storage, and playback into independent components.

### Presentation Layer

Responsible for:

- Document library.
- Document import.
- Language selection.
- Generation progress.
- Audio player.
- Application settings.

UI components do not directly manage native TTS engines, database queries, or filesystem operations.

Routes contain navigation only and delegate screens to `src/features/`. Feature code consumes
business-agnostic controls from `src/components/ui` instead of importing Expo UI directly. Those
controls prefer Expo UI's universal API and isolate Jetpack Compose or SwiftUI variants behind
platform files when native behavior differs materially. React Native primitives remain appropriate
for navigation shells, safe areas, virtualization, and capabilities Expo UI does not provide.

### Document Service

Responsible for:

- Document import.
- Text extraction.
- Text normalization.
- Document identification.
- Text chunking.

### TTS Service

Responsible for:

- Native TTS integration.
- Voice discovery and validation.
- Language selection.
- Audio synthesis.
- Native synthesis lifecycle management.
- Synthesis error handling.

Platform-specific implementations are exposed through a shared interface.

### Generation Service

Responsible for:

- Generation queue management.
- Chunk processing.
- Progress tracking.
- Cancellation and recovery.
- Preventing duplicate generation.
- Persisting generation results.

Generation state must survive application restarts.

Long-running background generation follows operating system restrictions. When continuous background execution is unavailable, generation resumes from the last completed chunk.

### Playback Service

Responsible for:

- Local audio playback.
- Playback queues.
- Seeking.
- Playback speed.
- Background media controls.
- Audio interruptions.
- Playback state persistence.

The playback service must not depend on the TTS service.

### Storage Layer

Responsible for:

- SQLite database access.
- Database migrations.
- Persistent file management.
- Audio file validation.
- Storage usage calculation.
- Document and recording deletion.
- Recovery from inconsistent database and filesystem states.

## Data Model

### Document

- `id`
- `title`
- `sourceFilePath`
- `sourceFormat`
- `contentHash`
- `language`
- `generationStatus`
- `createdAt`
- `updatedAt`

### Audio Chunk

- `id`
- `documentId`
- `sequenceIndex`
- `text`
- `textHash`
- `audioFilePath`
- `durationMs`
- `fileSizeBytes`
- `voiceId`
- `generationStatus`
- `errorMessage`
- `createdAt`
- `updatedAt`

### Playback State

- `documentId`
- `chunkId`
- `positionMs`
- `playbackSpeed`
- `updatedAt`

### Application Settings

- Default language.
- Default playback speed.
- Preferred voice per supported language.

Database relationships, indexes, and uniqueness constraints must prevent duplicate chunks and orphaned records.

Database migrations preserve existing documents, recordings, and playback progress.

## Generation Lifecycle

Documents and audio chunks use explicit generation states:

- `pending`
- `processing`
- `completed`
- `failed`
- `cancelled`

Generation progress is derived from successfully completed chunks.

Interrupted processing states are reconciled when the application restarts.

A chunk is considered complete only when its audio file exists, is valid, and its metadata has been persisted successfully.

Repeated generation requests must be idempotent and must not produce duplicate recordings.

## User Interface

The interface prioritizes audio consumption rather than visual reading.

Android follows Material conventions and iOS follows SwiftUI conventions while both platforms
expose the same app-level behavior. Semantic design tokens own brand colors, spacing, typography,
radii, and control sizing. Feature screens must not introduce a second design system or depend on
platform-specific Expo UI APIs.

### Library Screen

- Imported documents.
- Document titles and languages.
- Audio generation status.
- Listening progress.
- Document import and deletion.

### Player Screen

- Document title.
- Playback progress.
- Playback duration.
- Play and pause controls.
- Seek controls.
- Playback speed control.
- Audio generation progress when applicable.

### Settings Screen

- Default playback speed.
- Language preferences.
- Available TTS voices.
- Local storage usage.

Synchronized text highlighting and word-by-word reading visualization are intentionally excluded.

## Performance and Reliability

- Avoid blocking the JavaScript or native UI thread.
- Process large documents incrementally.
- Avoid loading entire audiobooks into memory.
- Limit concurrent synthesis operations.
- Prevent duplicate generation jobs.
- Persist completed work incrementally.
- Check available storage before and during generation.
- Handle missing and corrupted audio files gracefully.
- Preserve completed recordings after application crashes.
- Avoid unnecessary document parsing, database queries, and filesystem operations.
- Keep playback responsive while audio generation is running.

## Privacy and Data Ownership

Documents, extracted text, generated audio, playback history, and settings remain on the device.

The application does not require:

- User accounts.
- Authentication.
- Remote databases.
- Analytics.
- Telemetry.
- External document processing.
- Cloud-based speech synthesis.

Uninstalling the application or clearing its application data may permanently remove locally stored documents, recordings, and settings.

## Testing

Automated tests cover:

- Document text normalization.
- Text chunking and ordering.
- Generation state transitions.
- Duplicate generation prevention.
- Playback progress persistence.
- Database migrations.
- Interrupted generation recovery.
- Missing and corrupted audio files.
- Document deletion and filesystem cleanup.

Device-level testing verifies:

- Speech synthesis in supported languages.
- Playback in airplane mode.
- Offline synthesis with installed offline voices.
- Switching between generated audiobooks.
- Playback after application and device restarts.
- Playback without an available TTS engine.
- Playback speed changes without regeneration.
- Background and lock-screen playback.
- Large documents containing 400 or more pages.
- Recovery after interrupted generation.
- Playback while another document is being generated.
- Handling insufficient storage.

## Acceptance Criteria

The following requirements define the expected application behavior:

1. Previously generated audiobooks remain playable in airplane mode.
2. Switching between generated books does not trigger audio regeneration.
3. Each book retains its independent playback position.
4. Changing playback speed does not modify generated audio files.
5. Interrupted generation resumes without repeating completed work.
6. Application restarts and updates preserve existing recordings.
7. Missing TTS voices do not prevent existing audio playback.
8. Large documents are processed without excessive memory consumption.
9. All core functionality operates without a deployed backend or paid API.
10. Deleting a document removes its associated application data and generated audio.

## Development Guidelines

- Use strict TypeScript.
- Prefer simple, maintainable implementations.
- Separate business logic from UI components.
- Isolate platform-specific functionality.
- Avoid unnecessary dependencies and architectural complexity.
- Verify dependency compatibility and licensing.
- Use documented native APIs.
- Handle asynchronous operations and errors explicitly.
- Preserve backward compatibility with existing local data.
- Never introduce paid services or backend dependencies.
- Never replace persistent audio generation with real-time TTS playback.
- Keep implementation aligned with the requirements defined in this document.

## Out of Scope

- Cloud synchronization.
- User accounts and authentication.
- Backend infrastructure.
- Paid TTS providers.
- AI-generated premium voices.
- Voice cloning.
- Extensive language and accent support.
- Synchronized text highlighting.
- OCR for scanned documents.
- DRM-protected document processing.
- Social features.
- Advertising and monetization.

## References

- [React Native](https://reactnative.dev/)
- [Android TextToSpeech API](https://developer.android.com/reference/android/speech/tts/TextToSpeech)
- [Android Voice API](https://developer.android.com/reference/android/speech/tts/Voice)
- [Apple AVSpeechSynthesizer](https://developer.apple.com/documentation/avfaudio/avspeechsynthesizer)
- [SQLite](https://www.sqlite.org/)
- [React Native Track Player](https://rntp.dev/)
- [@Voice Aloud Reader — original inspiration](https://play.google.com/store/apps/details?id=com.hyperionics.avar)
