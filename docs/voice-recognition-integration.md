# On-device speech recognition

## Selected engine

PennyVoice will use Fluid Speech Mini (Core ML) for English speech recognition on iOS.

- Model repository: https://huggingface.co/FluidVoice-Labs/fluid-speech-mini-coreml
- Model runtime: FluidAudio (Swift)
- Model license: CC BY 4.0; include the attribution "Fluid Speech Mini by FluidVoice".
- Model package is approximately 253 MB and must be downloaded separately from the app bundle.
- The model card specifies iOS 18 / macOS 15 or later for this model build.

## Integration decisions

1. Keep the Core ML model out of the initial application bundle.
2. Download model assets on first opt-in/use, verify the download, and persist them in the app's Application Support directory.
3. Initialize FluidAudio lazily and keep a single recognizer instance while voice capture is active.
4. Transcribe locally; audio must not be uploaded to a transcription service.
5. Return transcript text to the existing TypeScript expense parsing flow. Speech recognition must not save an expense by itself.
6. Expose model state (not downloaded, downloading, ready, failed) and transcription errors to the UI.
7. Add cancellation, retry-safe downloads, and cleanup of partial downloads.
8. Benchmark on the target iPhone for cold start, warm transcription latency, peak memory, and battery impact before calling the integration production-ready.

## Compatibility note

The model card's Swift sample uses AsrModels.load with version .fluidParakeetMini and identifies the altic-dev FluidAudio fork. Do not silently substitute the upstream FluidInference package or a different model version. Pin and verify the exact Swift package revision/API before implementing the native bridge.

## Current platform setting

The app's iOS deployment target is set to 18.0 to match the selected model's stated minimum OS requirement. This is an intentional iOS-only requirement; Android continues to use its existing path until a separate engine is selected.

## Attribution

Fluid Speech Mini by FluidVoice — licensed under CC BY 4.0.
