export type SpeechModelStatus = 'notDownloaded' | 'downloading' | 'ready' | 'failed';

export type SpeechModelState = {
  status: SpeechModelStatus;
  downloaded: boolean;
  error: string | null;
};

export type SpeechTranscription = {
  text: string;
  durationMs: number;
};
