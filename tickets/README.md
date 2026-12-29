# Text-to-Speech Reader

T2 is done. The owner authorized [T3–T10](prototype.md) as an Android-only prototype and will handle device testing. T11 is outside this batch.

T3–T8 and T10 are done for the prototype. [T9](T9.md) is partial because lock-screen jumps stop at segment boundaries. Static checks and independent review passed across the batch.

Personal, free, offline Expo app for Android. Keep files and history on device. Use existing packages and no custom native code.

After each ticket run `npm run lint:fix`, `npm run format` and `npm run check`. The last command runs lint with zero warnings, TypeScript and Oxfmt verification.

| Ticket                                                   | Depends on |
| -------------------------------------------------------- | ---------- |
| [T1 Expo foundation and quality checks](T1.md)           | None       |
| [T2 Offline speech and playback device trial](T2.md)     | 01         |
| [T3 Local library and document import](T3.md)            | 01         |
| [T4 Text extraction and preview](T4.md)                  | 03         |
| [T5 Offline voices and generation settings](T5.md)       | 02, 04     |
| [T6 Resumable book conversion](T6.md)                    | 05         |
| [T7 Serial queue and failure recovery](T7.md)            | 06         |
| [T8 Audiobook player and book switching](T8.md)          | 06         |
| [T9 Background playback and lock-screen controls](T9.md) | 07, 08     |
| [T10 Storage and deletion](T10.md)                       | 07, 08     |
| [T11 End-to-end release verification](T11.md)            | T1–T10     |

## Completion criteria

- For T3–T10, Done means implemented, statically checked and independently reviewed. Document known limitations.
- Verification scenarios are for the owner. No automated or device testing is required for this prototype.

## Shared behavior

Library is the file list. Import → preview → configure → Generate → queued → generating → ready. Failure offers Retry. Cancel returns to configuration and discards incomplete audio. An interruption resumes saved work on reopen. Only ready recordings can play. Removing audio returns the book to configuration. Deleting removes the app copy. Listening and generation are independent.

Keep documents, audio, preferences and history local. No accounts, cloud sync, advertising, analytics, paid voices, OCR, DRM support, synchronized reading or store deployment. Test with local fixtures and installed offline voices. Keep technical choices provisional where T2 must validate them.
