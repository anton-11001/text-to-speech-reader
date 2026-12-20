import type { DocumentId, GenerationStatus } from '@/domain/models';

export type GenerationProgress = {
  documentId: DocumentId;
  status: GenerationStatus;
  completedChunks: number;
  totalChunks: number;
};

export interface GenerationService {
  enqueue(documentId: DocumentId): Promise<void>;
  cancel(documentId: DocumentId): Promise<void>;
  retry(documentId: DocumentId): Promise<void>;
  resume(documentId: DocumentId): Promise<void>;
  getProgress(documentId: DocumentId): Promise<GenerationProgress>;
}
