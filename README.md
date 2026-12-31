# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

We’re starting from scratch with React Native and Expo for Android and iOS. I was wrong to assume you had an existing setup, and I kept reopening a build decision you’d already settled.
The main technical risk is converting a long book while the phone is locked and another book is playing. Expo Speech exposes controls for speaking text aloud. For saved recordings, Android can write speech directly to a file, and iOS can deliver audio buffers for the app to save. I’d use those native capabilities through Expo and an existing audio library for playback. Expo Speech (https://docs.expo.dev/versions/latest/sdk/speech/) · Android TextToSpeech (https://developer.android.com/reference/android/speech/tts/TextToSpeech) · Apple AVSpeechSynthesizer (https://developer.apple.com/documentation/avfaudio/avspeechsynthesizer/write(_:tobuffercallback:))
I’d verify background conversion and simultaneous playback on both platforms first. iOS can interrupt continued background work, so saving progress throughout conversion matters. We still need to verify how reliably conversion continues with the screen locked. Apple background tasks (https://developer.apple.com/documentation/backgroundtasks/bgcontinuedprocessingtask)
First release for review
Library — Show imported TXT files and PDFs with selectable text in a file-style list. Support large books, renaming, generation and listening progress, Remove audio, and Delete book.
Generation — Choose an installed offline language and voice, then tap Generate. Convert one book at a time in queue order. Make each book playable once its entire recording is ready.
Recovery — Resume interrupted work automatically from the last saved point when the app reopens. Cancel discards unfinished audio and keeps the document. A failure shows the error and Retry beside the book. Either way, the queue advances.
Player — Tapping a completed book saves the current book’s position, opens the Player, and immediately starts the selected book from its saved position. Support seeking, background playback, lock-screen play/pause and 15-second jumps in both directions. Remember one playback speed across books.
Settings and privacy — Manage voice and language defaults, playback preferences, and storage. Keep documents, recordings, and history on the phone. Saved audio stays playable offline even if the voice is later removed. The app is free, private, and for your own use.
Does this capture the first release you want? Once you confirm or correct it, I’ll put together the ordered backlog for review before planning.

I want to create a new application. Use $brainstorming to interview me one question at a time. Wait for each answer. Clarify users, goals, core journeys, constraints and first release scope. Summarize our decisions for review before planning.
In terms of users it's only me and I don't plan to deployed or anything like that I would just need this application to work on my device I would like to just do the build given my React Native Expo setup and simply download this build on my device on my phone and use it No other tool should be required to do that
Product Vision — Text-to-Speech Audiobook Reader
Core Idea
Build a free, offline-first mobile application that allows users to convert books and text documents into audiobooks and listen to them anytime.
Unlike traditional text-to-speech readers that generate speech during playback, the application generates and permanently stores audio on the user's device. Once generated, a book behaves like a regular audiobook, without requiring repeated processing or an internet connection.
Core Features
Document import: Support TXT, EPUB, and text-based PDF documents, including large books containing hundreds of pages.
Personal library: Manage imported books, rename or delete them, and view generation and listening progress.
Audio generation: Convert documents into audio using freely available device voices, with language selection.
Audiobook player: Play, pause, seek, and adjust playback speed without regenerating audio.
Background playback: Continue listening with the application minimized or the screen locked.
Seamless book switching: Instantly switch between previously generated audiobooks.
Listening progress: Automatically remember and restore the listening position for each book.
Storage management: View local storage usage and remove unwanted books and recordings.
I would like you to display the uploaded books is just like A files
And about generated completed audio is simply like a player You know any any player available and the usage is audio player usage I think we can even think about library to use because we don't need to develop our own audio listening functionalities because I'm certain there is a plenty of already made up free solutions that would just like work as the audio player for us
Product Principles
Completely free, without subscriptions or advertising.
Offline-first experience.
All documents, recordings, preferences, and listening history remain on the user's device.
Generate audio once and reuse it indefinitely.
Previously generated audiobooks remain playable regardless of internet connectivity or voice availability.
Audio generation must not interfere with listening.
User Experience
The application should provide three primary areas:
Library: Import, manage, and select books.
Player: Listen to audiobooks and control playback.
Settings: Manage language preferences, available voices, playback defaults, and storage.
The experience should focus on listening rather than visual reading.
Out of Scope
User accounts and authentication.
Cloud storage and synchronization.
Paid speech generation services.
Premium AI voices and voice cloning.
Advanced voice customization.
Synchronized text highlighting.
Scanned document recognition.
DRM-protected documents.
Social features, analytics, and monetization.
Ultimate Goal
Create a simple, private, and completely free application that transforms personal documents into reusable audiobooks, providing the convenience of a traditional audiobook player without subscriptions, internet dependency, or repeated audio generation.
