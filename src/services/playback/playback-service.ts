import type { DocumentId } from '@/domain/models';

export type PlaybackSnapshot = {
  documentId: DocumentId | null;
  playing: boolean;
  positionMs: number;
  durationMs: number;
  playbackSpeed: number;
};

export interface PlaybackService {
  loadDocument(documentId: DocumentId): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  seekTo(positionMs: number): Promise<void>;
  setPlaybackSpeed(speed: number): Promise<void>;
  getSnapshot(): PlaybackSnapshot;
}
