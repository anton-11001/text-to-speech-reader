# M3 — Document library and lifecycle

Status: **Planned**  
Depends on: [M2](02-generation-recovery.md)  
Unlocks: format expansion, background playback, and complete settings UX

## Outcome

Users can manage multiple documents, switch instantly between already-generated audiobooks, and retain independent generation and listening progress for every book.

## Scope

- Library list with title, language, generation progress, listening progress, and actionable errors.
- Import additional TXT documents without disturbing active playback or generation.
- Rename and delete documents.
- Switch between documents without re-extraction or regeneration.
- Persist independent current chunk, position, rate, and last-listened timestamp.
- Report per-document and total managed storage usage.
- Reconcile missing source/audio files and orphan filesystem entries without silently destroying recoverable data.

Excluded: EPUB/PDF, background media controls, extensive voice customization, cloud sync, and cross-device state.

## Lifecycle rules

- Document identity is stable and independent from title or source filename.
- A matching content hash may inform duplicate handling, but import must not silently merge two user-visible library entries.
- Rename changes display metadata only.
- Switching documents atomically saves outgoing playback state before loading the incoming queue.
- Delete is explicit and scoped: stop relevant generation/playback, delete owned rows and managed files, then report partial cleanup failures for reconciliation.
- Never delete an external source file selected through the system picker.

## Implementation tasks

- [ ] Add library queries that derive progress efficiently without loading all chunk text or audio metadata.
- [ ] Build library, document action, and empty/error states using thin routes and feature components.
- [ ] Support multiple durable generation intents while keeping native synthesis concurrency bounded.
- [ ] Implement atomic playback-state save/load during document switching.
- [ ] Implement rename validation and conflict-independent document identity.
- [ ] Implement deletion as a recoverable workflow with precise ownership of database rows and managed files.
- [ ] Add storage-usage calculation that can run incrementally on large libraries.
- [ ] Add startup reconciliation reports for missing managed files, corrupted completed audio, and orphan files.
- [ ] Add integration tests with multiple documents in different generation/playback states.
- [ ] Verify playback of one document remains responsive while another document generates.

## Validation

- Switching between generated books is immediate and causes no extraction or synthesis calls.
- Each document restores its own position and playback rate across switches and restarts.
- Rename preserves IDs, chunks, audio, and playback progress.
- Deleting one document removes only its managed source, audio, generation metadata, and playback state.
- Missing TTS engines do not prevent library access or playback of existing audio.
- Root acceptance criteria 2, 3, 7, and 10 pass.

## Stop and re-plan when

- Deletion cannot distinguish application-owned files from external picker content.
- Progress queries require full-library materialization or cause visible playback stalls.
- Supporting multiple queued documents would permit concurrent native synthesis without evidence that it is safe.
