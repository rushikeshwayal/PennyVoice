# On-device speech recognition

## Selected engine

PennyVoice will use Fluid Speech Mini (Core ML) for English speech recognition on iOS.

- Model card: https://huggingface.co/FluidVoice-Labs/fluid-speech-mini-coreml
- Runtime: the `altic-dev/FluidAudio` Swift package.
- Model version: `AsrModelVersion.fluidParakeetMini`.
- Model license: CC BY 4.0. Include the attribution `Fluid Speech Mini by FluidVoice`.
- Approximate model download: 253 MB. Keep it outside the initial app bundle.
- Model card requirement: iOS 18 or later.

## Verified model-loading behavior

The Altic FluidAudio source declares `fluidParakeetMini` as a local-model-only variant. Its `downloadAndLoad` path does not download the model; it throws an instruction to install the hosted model archive first. The documented archive is:

`https://models.fluidvoice.app/parakeet/fluid-mini/1.0.0/fluid-parakeet-mini-coreml.tar`

After downloading and safely extracting the archive into the version-specific Application Support cache, load it with `AsrModels.load(from:version: .fluidParakeetMini)` (using the package's actual argument labels). Verify the expected model files and vocabulary before loading. Do not assume the Hugging Face repository's raw files can simply be placed in the cache without matching the package's expected layout.

## React Native wrapper decision

`@fluidinference/react-native-fluidaudio` is not suitable unchanged for this requirement. Its current native `initializeAsr` implementation calls `AsrModels.downloadAndLoad(version: .v3)`, which selects the standard Parakeet v3 model, not Fluid Speech Mini. Its streaming default is a separate Parakeet EOU model. Do not install or initialize this wrapper as-is for PennyVoice's Mini engine.

Implement a narrow iOS native module that:

1. Downloads the verified Fluid Speech Mini archive to a temporary file with progress and cancellation.
2. Checks HTTP completion, archive size, and extraction paths; rejects path traversal and incomplete archives.
3. Extracts to a staging directory, verifies required Core ML bundles and vocabulary, then atomically moves it into the version-specific cache.
4. Initializes `AsrManager` once, lazily, using `AsrModels.load(..., version: .fluidParakeetMini)` and `loadModels`.
5. Transcribes local audio files and returns text plus timing/confidence metrics to TypeScript.
6. Keeps audio on-device and never saves an expense automatically; existing expense parsing/review remains a separate step.
7. Exposes model status (`notDownloaded`, `downloading`, `ready`, `failed`) and cleanup.

## Performance and safety requirements

- Never bundle the model in the app binary.
- Never download or initialize diarization, TTS, VAD, or the standard v3 model for this feature.
- Use lazy initialization and reuse the loaded ASR manager; release it when appropriate.
- Benchmark cold start, warm transcription latency, peak memory, and battery on the target iPhone before claiming production readiness.
- Include adequate free-space checks before downloading and extracting; archive extraction can temporarily require more storage than the final model.

## Platform

The iOS deployment target is 18.0 to match the model card. Android is unchanged and does not receive this iOS-only native dependency.

## Attribution

Fluid Speech Mini by FluidVoice — licensed under CC BY 4.0.
