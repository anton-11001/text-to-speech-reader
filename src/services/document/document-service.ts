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

export interface DocumentService {
  importDocument(request: ImportDocumentRequest): Promise<ImportedDocument>;
}
