# M4 — EPUB and text-based PDF import

Status: **Planned**  
Depends on: [M3](03-document-library.md)  
May run alongside: M5 and M6

## Outcome

Users can import non-DRM EPUB and text-based PDF documents into the same normalized-text, chunking, generation, and library pipeline already proven for TXT.

## Scope

- Detect supported format from validated content and extension metadata.
- Extract EPUB reading order, headings, paragraphs, and relevant text while ignoring navigation/markup noise.
- Extract embedded text from PDFs incrementally and reject image-only/scanned PDFs with an explicit unsupported message.
- Preserve chapter/paragraph boundaries as chunking hints without creating a second chunking implementation.
- Handle malformed, encrypted, DRM-protected, empty, and excessively large inputs safely.
- Persist import progress and clean temporary extraction artifacts after failure or cancellation.

Excluded: OCR, DRM bypass, layout-faithful rendering, synchronized highlighting, images, tables, annotations, and visual reading features.

## Parser selection gate

Before adopting dependencies, create representative fixtures and validate candidate parsers against Expo SDK 58, React Native's New Architecture, Android offline execution, license compatibility, incremental processing, bundle size, and memory use. Prefer JavaScript/TypeScript libraries that do not require unavailable Node built-ins; use a local native adapter only when evidence shows it is necessary.

Do not ship a parser that uploads documents, requires a service, executes embedded document scripts, or extracts an entire 400-page document into multiple full-size in-memory copies.

## Unified document contract

Each extractor returns a stream/iterator of ordered semantic blocks:

- stable source order;
- block kind such as heading or paragraph;
- normalized plain text;
- optional chapter/section label;
- no parser-specific objects beyond the document service.

The existing normalizer and chunker consume those blocks. Format-specific code must not write audio, invoke TTS, or update playback.

## Implementation tasks

- [ ] Add representative legal test fixtures for TXT, EPUB, text PDF, image-only PDF, malformed files, empty files, and oversized documents.
- [ ] Record parser evaluation evidence and pin approved dependency versions/licenses.
- [ ] Implement content-aware format validation and structured import errors.
- [ ] Implement EPUB ordered-content extraction with cancellation and bounded memory.
- [ ] Implement text-PDF extraction with cancellation and bounded memory.
- [ ] Feed semantic blocks through the shared normalization/chunking path.
- [ ] Persist import progress only if needed for observed large-file latency; include a migration when added.
- [ ] Ensure failed imports remove managed partial source/extraction files and incomplete database state.
- [ ] Add library/UI format labels and actionable unsupported-document messages.
- [ ] Run large-document generation using the existing recovery pipeline.

## Validation

- Extracted text follows EPUB spine order and PDF page order.
- Chapter, paragraph, punctuation, and sentence boundaries survive sufficiently for natural chunking.
- Re-importing identical content produces deterministic hashes and chunk order.
- Malformed, encrypted, DRM-protected, and scanned PDFs fail without crashes, orphan data, or misleading OCR promises.
- Cancellation leaves the library and managed filesystem consistent.
- A 400-page fixture imports and chunks without excessive memory growth or blocking playback.
- Root acceptance criterion 8 passes for extraction and chunk creation.

## Stop and re-plan when

- No compatible parser satisfies offline, licensing, security, and memory constraints.
- Format support would require OCR, a server, or a paid SDK.
- Parser output cannot be converted into the shared semantic-block contract without format-specific generation logic.
