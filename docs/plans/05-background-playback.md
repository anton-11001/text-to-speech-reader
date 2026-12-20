# M5 — Background playback and media controls

Status: **Planned**  
Depends on: [M3](03-document-library.md)  
May run alongside: M4 and M6

## Outcome

Locally generated audiobooks play as a continuous queue while the app is backgrounded or the screen is locked, with correct notification, lock-screen, Bluetooth, and headphone controls.

## Scope

- Queue completed local audio chunks as one logical audiobook.
- Play/pause, seek forward/backward, absolute seek, speed control, and pitch preservation.
- Background and locked-screen playback.
- Notification and lock-screen metadata/controls.
- Bluetooth/headphone play, pause, next/previous intent handling, and disconnect behavior.
- Audio-focus interruptions, route changes, and resume policy.
- Persist progress during background operation and lifecycle transitions.
- Append newly completed generation chunks without rebuilding or restarting the active queue.

Excluded: streaming, downloads, cloud media catalogs, casting, social sharing, equalizers, and audio editing.

## Playback contract

`PlaybackService` owns the native player and exposes document-level state. UI must not reason about native track-player IDs. A queue item maps to a stable audio-chunk ID and local managed path; logical document time is derived from ordered chunk durations and the current within-chunk position.

Required behavior:

- Crossing a chunk boundary must appear continuous to the user.
- Seeking maps logical audiobook time to a chunk and within-chunk offset.
- Missing/corrupt chunks produce a recoverable gap/error and never trigger TTS from the playback layer.
- Queue rebuilds preserve the closest valid logical position.
- Playback speed changes player behavior only and never regenerate files.

## Implementation tasks

- [ ] Revalidate the selected playback library's SDK 58/New Architecture/background-service compatibility and document native configuration.
- [ ] Formalize queue-item and logical-position mapping with unit tests.
- [ ] Implement background service registration and CNG/config-plugin changes.
- [ ] Implement document metadata, artwork fallback, notification, and lock-screen controls.
- [ ] Map remote media commands to document-level playback operations.
- [ ] Implement audio focus, interruptions, noisy-route/headphone disconnect, and resume policy.
- [ ] Persist progress on a bounded interval and on pause, seek, track transition, document switch, and lifecycle events.
- [ ] Append newly completed chunks to the active queue without losing state.
- [ ] Handle deletion, regeneration, or corruption of queued chunks safely.
- [ ] Add physical-device tests; emulator-only evidence is insufficient for headset and lock-screen behavior.

## Validation

- Playback continues with the screen locked and the app backgrounded.
- Notification, lock-screen, Bluetooth, and headphone controls reflect and change real state.
- Speed changes preserve pitch and audio files remain byte-identical.
- Queue transitions preserve ordering and progress across at least 100 chunks.
- Incoming interruption pauses/ducks according to platform policy and resumes only when appropriate.
- Headphone disconnect does not continue unexpected loudspeaker playback.
- Restart restores the persisted position within an accepted bounded interval.
- Playback remains responsive while another document generates.
- Root acceptance criteria 1, 2, 3, and 4 pass under background conditions.

## Stop and re-plan when

- The playback library cannot meet background/media-control requirements under the current architecture.
- Appending generated chunks requires resetting user position or duplicating queue items.
- A desired resume policy conflicts with Android audio-focus guidance; prefer platform-safe behavior.
