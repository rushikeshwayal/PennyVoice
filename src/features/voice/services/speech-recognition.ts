import { requireNativeModule } from 'expo-modules-core';

type NativeSpeechStatus = {
  status: 'notDownloaded' | 'downloading' | 'ready' | 'failed';
  downloaded: boolean;
  error: string | null;
};

type NativeTranscription = {
  text: string;
  durationMs: number;
};

type FluidSpeechMiniNativeModule = {
  getStatus(): Promise<NativeSpeechStatus>;
  downloadModel(): Promise<NativeSpeechStatus>;
  initialize(): Promise<{ ready: boolean }>;
  transcribe(audioFilePath: string): Promise<NativeTranscription>;
  removeModel(): Promise<NativeSpeechStatus>;
};

const nativeModule = requireNativeModule<FluidSpeechMiniNativeModule>('FluidSpeechMini');

export const speechRecognition = {
  getStatus: () => nativeModule.getStatus(),
  downloadModel: () => nativeModule.downloadModel(),
  initialize: () => nativeModule.initialize(),
  transcribe: (audioFilePath: string) => nativeModule.transcribe(audioFilePath),
  removeModel: () => nativeModule.removeModel(),
};
