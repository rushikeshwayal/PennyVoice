# Fluid Speech Mini native integration

## Runtime selection

- Swift package: `https://github.com/altic-dev/FluidAudio.git`
- Pinned revision: `296b04be9cb0f05c62bcb0ad12efe54d98c7bf1f`
- Product: `FluidAudio`
- Model: `.fluidParakeetMini` (English, Core ML)
- iOS deployment target: 18.0
- Model archive: `https://models.fluidvoice.app/parakeet/fluid-mini/1.0.0/fluid-parakeet-mini-coreml.tar`
- Expected archive size: 254,089,750 bytes
- Model attribution: Fluid Speech Mini by FluidVoice (CC BY 4.0)

The React Native wrapper is deliberately not used: its default initializer selects Parakeet v3, not Fluid Speech Mini.

## Local module API

The local Expo module is registered from `modules/fluid-speech-mini`.

TypeScript entry point: `src/features/voice/services/speech-recognition.ts`.

- `getStatus()`: model state.
- `downloadModel()`: download, extract, validate and install the model.
- `initialize()`: lazy-load Core ML models into an in-memory `AsrManager`.
- `transcribe(audioFilePath)`: transcribe an existing local audio file.
- `removeModel()`: release the manager and remove downloaded model files.

The module returns transcription text and elapsed milliseconds. It does not parse transactions, write expense storage, or create an expense. The caller must show the recognized words to the user and require explicit confirmation before passing any structured expense to the expense service.

## Installer guarantees

The installer downloads to a temporary file, checks HTTP status and exact archive length, extracts regular TAR files only, rejects absolute paths, parent traversal and unsupported link entries, then checks the extracted file set against the manifest. Every manifest entry is checked for exact byte length and SHA-256. Installation occurs in a staging directory and the final directory is only made visible after verification.

The model remains in Application Support, outside the application bundle. No speech audio is uploaded.

## Build and validation status

This change has not yet been compiled with Xcode or tested on an iPhone. The Swift Package Manager project-injection hook, FluidAudio linking, Core ML model load, and actual audio transcription must be verified in an iOS build. Do not treat this bridge as production-ready until those checks pass.
