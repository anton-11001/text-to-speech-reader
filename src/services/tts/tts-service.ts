export type TtsVoice = {
  id: string;
  languageTag: string;
  name: string;
  networkRequired: boolean;
  quality?: number;
};

export type SynthesizeToFileRequest = {
  utteranceId: string;
  text: string;
  outputFilePath: string;
  voiceId: string;
  languageTag: string;
};

export type SynthesizeToFileResult = {
  utteranceId: string;
  outputFilePath: string;
};

export interface TtsService {
  initialize(): Promise<void>;
  listVoices(): Promise<readonly TtsVoice[]>;
  getMaxInputLength(): Promise<number>;
  synthesizeToFile(request: SynthesizeToFileRequest): Promise<SynthesizeToFileResult>;
  cancel(utteranceId: string): Promise<void>;
  release(): Promise<void>;
}
