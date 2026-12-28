# On-device speech recognition

## Selected engine

PennyVoice will use Fluid Speech Mini (Core ML) for English speech recognition on iOS.

- Model card: https://huggingface.co/FluidVoice-Labs/fluid-speech-mini-coreml
- Runtime: the `altic-dev/FluidAudio` Swift package.
- Model version: `AsrModelVersion.fluidParakeetMini`.
- Model license: CC BY 4.0. Include the attribution `Fluid Speech Mini by FluidVoice`.
- Hosted archive: 254,089,750 bytes (about 242.35 MiB / 254.09 MB decimal), kept outside the initial app bundle.
- Model config minimum OS: iOS 18.0 (macOS 15.0 for macOS).
- Audio contract: 16 kHz, 15-second window.
- Model config reports 4.64% WER across eight public English test sets; this is a self-reported benchmark, not a measurement on PennyVoice's target iPhone.

## Verified archive layout

The downloaded archive was inspected on Windows PowerShell. It contains one top-level `fluid-parakeet-mini-coreml/` directory with:

- `Preprocessor.mlmodelc/`
- `Encoder-1.mlmodelc/` through `Encoder-4.mlmodelc/`
- `Decoder.mlmodelc/`
- `JointDecision.mlmodelc/`
- `config.json`
- `manifest.json`
- `parakeet_vocab.json` and `parakeet_v3_vocab.json`

The config identifies the encoder layout as `split4`: Encoder-1 through Encoder-4 run back-to-back, passing hidden output to the next encoder piece. The configured vocabulary is `parakeet_vocab.json` (8,192 tokens). Do not rename the split encoder components or substitute a single Encoder bundle.

The manifest provides the expected size and SHA-256 for each file. The installer should validate archive contents against that manifest before committing the model into its cache. It must reject path traversal, missing files, size mismatches, and hash mismatches. Extract into a staging directory first, then atomically move the verified model directory into the cache.

## Verified model-loading behavior

The Altic FluidAudio source declares `fluidParakeetMini` as a local-model-only variant. Its `downloadAndLoad` path does not download the model; it throws an instruction to install the hosted model archive first. The hosted archive is:

`https://models.fluidvoice.app/parakeet/fluid-mini/1.0.0/fluid-parakeet-mini-coreml.tar`

After downloading and safely extracting the archive into the version-specific Application Support cache, load it with `AsrModels.load(from:version: .fluidParakeetMini)` (using the package's actual argument labels). Verify the expected model files and vocabulary before loading.

## React Native wrapper decision

`@fluidinference/react-native-fluidaudio` is not suitable unchanged for this requirement. Its current native `initializeAsr` implementation calls `AsrModels.downloadAndLoad(version: .v3)`, which selects the standard Parakeet v3 model, not Fluid Speech Mini. Its streaming default is a separate Parakeet EOU model. Do not install or initialize this wrapper as-is for PennyVoice's Mini engine.

## Native integration scope

Implement a narrow iOS native module that:

1. Downloads the hosted archive to a temporary file with progress and cancellation.
2. Checks HTTP completion and available disk space before extraction.
3. Validates archive paths and rejects path traversal.
4. Extracts to a staging directory and verifies every manifest-listed file's size and SHA-256 before moving it into the version-specific cache.
5. Initializes `AsrManager` once, lazily, using `AsrModels.load(..., version: .fluidParakeetMini)` and the package's supported initialization API.
6. Transcribes local audio files and returns recognized text plus available timing metrics to TypeScript.
7. Keeps audio on-device and never saves an expense automatically; existing expense parsing/review remains a separate step.
8. Exposes model status (`notDownloaded`, `downloading`, `ready`, `failed`) and a safe model-removal operation.

## Performance and safety requirements

- Never bundle the model in the app binary.
- Never download or initialize diarization, TTS, VAD, or the standard v3 model for this feature.
- Use lazy initialization and reuse the loaded ASR manager.
- Benchmark cold start, warm transcription latency, peak memory, and battery on the target iPhone before claiming production readiness.
- The archive's extracted size and temporary staging space must be measured; do not assume the compressed archive size is the required free-space amount.

## Platform

The iOS deployment target is 18.0 to match the model config. Android is unchanged and does not receive this iOS-only native dependency.

## Attribution

Fluid Speech Mini by FluidVoice — licensed under CC BY 4.0.
