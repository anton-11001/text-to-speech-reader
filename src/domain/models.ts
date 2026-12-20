export type DocumentId = string;
export type AudioChunkId = string;

export type SourceFormat = 'txt' | 'epub' | 'pdf';

export type GenerationStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export type DocumentRecord = {
  id: DocumentId;
  title: string;
  sourceFilePath: string;
  sourceFormat: SourceFormat;
  contentHash: string;
  language: string;
  generationStatus: GenerationStatus;
  createdAt: string;
  updatedAt: string;
};

export type AudioChunkRecord = {
  id: AudioChunkId;
  documentId: DocumentId;
  sequenceIndex: number;
  text: string;
  textHash: string;
  audioFilePath: string | null;
  durationMs: number | null;
  fileSizeBytes: number | null;
  voiceId: string | null;
  generationStatus: GenerationStatus;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PlaybackStateRecord = {
  documentId: DocumentId;
  chunkId: AudioChunkId | null;
  positionMs: number;
  playbackSpeed: number;
  updatedAt: string;
};
