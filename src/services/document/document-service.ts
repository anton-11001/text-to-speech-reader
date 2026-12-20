import type { DocumentId, SourceFormat } from '@/domain/models';

export type ImportDocumentRequest = {
  sourceUri: string;
  title: string;
  format: SourceFormat;
  language: string;
};

export type ImportedDocument = {
  documentId: DocumentId;
  contentHash: string;
  managedSourcePath: string;
};

export type DocumentSummary = {
  completedChunks: number;
  createdAt: string;
  id: DocumentId;
  title: string;
  totalChunks: number;
};

export interface DocumentService {
  importDocument(request: ImportDocumentRequest): Promise<ImportedDocument>;
  listDocuments(): Promise<readonly DocumentSummary[]>;
  pickAndImportTxt(): Promise<ImportedDocument | null>;
}
