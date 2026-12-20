# M2 — Durable generation and recovery

Status: **Planned**  
Depends on: [M1](01-txt-audiobook.md)  
Unlocks: reliable multi-document use and voice/settings work

## Outcome

Audio generation becomes a durable, idempotent workflow that can be cancelled, retried, resumed, and reconciled after app or device interruption without repeating valid completed work.

## Scope

- Persist generation intent and progress rather than relying on an in-memory loop.
- Enforce one active synthesis operation unless device evidence supports a higher safe limit.
- Support cancel, retry failed chunks, resume, and explicit regeneration.
- Reconcile `processing` records, temporary files, missing files, and corrupted files at startup.
- Continue exposing completed chunks to playback while later chunks are pending or failed.
- Respect platform background-execution limits; pause safely and resume later rather than promising unlimited background synthesis.

Excluded: background audio playback, multi-document UI, parser expansion, and automatic cloud/background workers.

## State model

Use the README states `pending`, `processing`, `completed`, `failed`, and `cancelled`. All transitions go through `GenerationService`, with transactional compare-and-set behavior so duplicate commands cannot produce duplicate work.

Required invariants:

- `completed` means the final file exists, validates, and has committed metadata.
- A chunk has at most one final audio file and one stable sequence position.
- Startup converts abandoned `processing` work into a resumable state after inspecting its files.
- Cancellation never deletes previously completed chunks.
- Retry clears only the selected failure metadata and never rewrites valid completed output.
- Progress derives from validated completed chunks, not requests submitted to TTS.

## Implementation tasks

- [ ] Specify the transition table, command idempotency rules, and repository compare-and-set operations.
- [ ] Add durable generation-job metadata only where chunk/document state is insufficient; include a migration and downgrade/rollback note.
- [ ] Replace the M1 loop with a queue runner driven from persisted eligible chunks.
- [ ] Add cancellation tokens across queue, native synthesis, temporary-file cleanup, and UI observation.
- [ ] Implement bounded retry with user-triggered retry as the default; do not create an endless automatic loop.
- [ ] Reconcile interrupted states and filesystem/database disagreement on application startup.
- [ ] Add explicit regeneration that creates a new attempt while retaining old playable audio until replacement is valid.
- [ ] Handle storage exhaustion before synthesis and re-check available space during long jobs.
- [ ] Expose progress and actionable error categories without exposing native exception strings as UI contracts.
- [ ] Add interruption tests for every transaction/file boundary.

## Validation

- Repeated enqueue/resume commands create no duplicate chunks or files.
- Killing the app during text persistence, synthesis, file promotion, or metadata commit recovers to a valid resumable state.
- A failed chunk does not hide earlier or later playable completed chunks.
- Cancellation stops new work, releases native resources, removes only incomplete temporary files, and preserves completed output.
- Retry processes failed/missing work only.
- Insufficient storage produces a stable error and preserves database/filesystem consistency.
- Root acceptance criterion 5 passes: interrupted generation resumes without repeating completed work.

## Stop and re-plan when

- Recovery would require deleting a valid completed file or incompatible schema history.
- Platform restrictions make a documented background promise impossible; narrow the promise rather than adding a server.
- A native engine cannot cancel safely; document cooperative cancellation boundaries and prevent the next chunk from starting.
