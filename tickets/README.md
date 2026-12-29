# Text-to-Speech Reader

Draft backlog for review. All tickets await refinement and approved plans.

Personal, free, offline Expo app for Android and iOS. Keep files and history on device. Use existing packages and zero custom Swift or Kotlin. Review any required deviation after the device trial.

Every ticket requires a passing npm run check and independent review. Setup includes Expo ESLint plus type-aware strictTypeChecked rules, zero warnings, strict TypeScript with indexed access and exact optional property checks, unused declarations, return, override and switch fallthrough checks, and Prettier with eslint-config-prettier. Reject explicit any, unsafe operations, floating promises, non-null assertions, incomplete state switches and Hooks violations. Ban @ts-ignore, require explained exceptions and reject unused suppressions. Provide lint, typecheck, format:check and format scripts. Git hooks remain undecided.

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

- Refine each draft with the owner and link its approved implementation plan before marking it Ready. Start only on instruction with dependencies Done. Track In Progress, In Review, Blocked (with reason) and Done here and in the ticket.
- Run npm run check and relevant automated tests. Exercise the ticket's verification cases and record outcomes, commands, device details where applicable and skipped checks with reasons. Include regression coverage for state transitions, recovery and concurrent actions where applicable.
- Require independent read-only review against scope, evidence, accessibility, local privacy and data integrity. Resolve blocking findings, rerun checks and repeat review before Done. T2 reports feasibility. T11 requires actual passing release evidence.

## Shared behavior

Library is the file list. Import → preview → configure → Generate → queued → generating → ready. Failure offers Retry. Cancel returns to configuration and discards incomplete audio. An interruption resumes saved work on reopen. Only ready recordings can play. Removing audio returns the book to configuration. Deleting removes the app copy. Listening and generation are independent.

Keep documents, audio, preferences and history local. No accounts, cloud sync, advertising, analytics, paid voices, OCR, DRM support, synchronized reading or store deployment. Test with local fixtures and installed offline voices. Keep technical choices provisional where T2 must validate them.
