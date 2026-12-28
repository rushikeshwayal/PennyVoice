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

## Native dependency wiring

`FluidSpeechMini` is an Expo module compiled as a CocoaPods target. Its podspec declares the FluidAudio Swift package through React Native 0.88's `spm_dependency` helper. This is important: attaching FluidAudio only to the host app target does not make the Swift module importable from the separate `FluidSpeechMini` pod target.

Expo SDK 58 includes the autolinking support needed to preserve pods that resolve Swift packages through `spm_dependency` when precompiled modules are enabled. The app-target Xcode project mutation plugin is not used.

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

The iOS build has reached Xcode compilation, but FluidAudio was previously linked only to the host app target and could not be imported by the `FluidSpeechMini` pod target. The podspec now declares the package dependency on the pod target itself. This wiring still requires an EAS/Xcode build to verify compilation, model loading, and actual audio transcription.
