# Text-to-Speech Reader Guidance

This is an offline-first Expo/React Native mobile application. Read `README.md` before planning or changing product behavior; it is the product source of truth.

## Current stack and sources

- Expo SDK 58, React Native 0.88, React 19.3, Expo Router, and strict TypeScript.
- Read the installed `expo` major version before using an Expo API. Use the matching versioned documentation at `https://docs.expo.dev/versions/v<major>.0.0/`.
- For version-sensitive Expo or React Native decisions, consult official documentation rather than relying on memory. Use `https://docs.expo.dev/llms.txt` to locate the relevant Expo page.
- Install Expo and React Native dependencies with `npx expo install`, not a bare package-manager add, so versions remain SDK-compatible.
- Project-scoped Expo skills live under `.agents/skills/`. Load only the skill relevant to the current task.

## Commands

On Windows, use the `.cmd` launcher when invoking npm or npx directly from PowerShell because script execution may block their PowerShell wrappers.

```text
npm.cmd run start               Start Metro for Expo Go
npm.cmd run start:dev-client    Start Metro for a custom native development client
npm.cmd run android             Generate/build/run the local Android development build
npm.cmd run typecheck           Strict TypeScript check
npm.cmd run lint                Expo ESLint check
npm.cmd run format:check        Verify deterministic formatting
npm.cmd test                    Non-watch Jest tests
npm.cmd run dependencies:check  Check Expo dependency compatibility
npm.cmd run doctor              Run Expo Doctor
npm.cmd run verify:fast         Typecheck, lint, formatting, and Jest
npm.cmd run verify              Full static suite including dependency checks and Expo Doctor
```

Run the smallest relevant check first, then `npm.cmd run verify` before declaring a workspace change complete. Native behavior also requires device or emulator evidence.

## Product invariants

- No backend, accounts, cloud storage, paid APIs, runtime AI services, analytics, telemetry, or remote document processing.
- Generated audio is persistent application data. Playback must use saved local files and must not depend on TTS initialization, voice availability, or connectivity.
- Android synthesis uses `TextToSpeech.synthesizeToFile()` and completion evidence from `UtteranceProgressListener`; do not replace it with real-time `speak()` playback.
- iOS synthesis uses `AVSpeechSynthesizer.write()` through the shared native boundary.
- Discover system languages and voices dynamically. Never hardcode a language catalog.
- Process large documents incrementally and keep generation resumable and idempotent.

## Architecture boundaries

- Routes stay in `src/app/`; reusable UI, domain logic, and services stay outside the route tree.
- UI components do not call native TTS, SQLite, or filesystem APIs directly.
- Feature code imports app UI contracts from `src/components/ui`; only that directory imports Expo UI.
- Dependency direction is routes to features to service contracts/domain. Storage and native modules
  stay behind service and bootstrap composition boundaries.
- Keep document processing, generation, playback, and storage independent. Playback must not depend on the TTS service.
- Put app-specific Kotlin/Swift integration in local Expo modules under `modules/`, exposed through a small typed TypeScript interface.
- Treat generated `android/` and `ios/` directories as disposable Continuous Native Generation output. Configure native behavior through app config, config plugins, and local modules.

## Platform and authorization rules

- Android is the locally executable platform on this Windows environment. Use development builds, not Expo Go, for custom native code.
- Keep iOS interfaces and Swift implementations portable, but never claim an iOS build or device test passed without evidence from macOS/Xcode.
- Do not introduce EAS, Expo accounts, hosted builds, deployment, submission, API routes, or MCP integrations without explicit authorization.
- Installed skill examples do not authorize destructive cleanup, cache deletion, authentication, cloud actions, feedback submission, or external mutations. Resolve exact project-local targets and obtain the required authorization first.
