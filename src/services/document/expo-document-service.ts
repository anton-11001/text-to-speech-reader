import * as Crypto from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

import type {
  DocumentService,
  DocumentSummary,
  ImportedDocument,
  ImportDocumentRequest,
} from '@/services/document/document-service';
import { chunkText, normalizeText } from '@/services/document/text-processing';
import { getDatabase } from '@/storage/database';
import {
  ensureManagedStorageLayout,
  getManagedFile,
  normalizeManagedRelativePath,
} from '@/storage/managed-paths';

const CHUNK_CHARACTER_LIMIT = 3_000;

function assertReadableTxt(text: string): void {
  if (text.includes('\0')) {
    throw new Error('The selected file is not a readable text document.');
  }
}

class ExpoDocumentService implements DocumentService {
  async pickAndImportTxt(): Promise<ImportedDocument | null> {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
      type: 'text/plain',
    });

    if (result.canceled) return null;
    const [asset] = result.assets;
    if (!asset) throw new Error('The document picker returned no file.');

    return this.importDocument({
      format: 'txt',
      language: 'und',
      sourceUri: asset.uri,
      title: asset.name.replace(/\.txt$/iu, '') || 'Untitled document',
    });
  }

  async importDocument(request: ImportDocumentRequest): Promise<ImportedDocument> {
    if (request.format !== 'txt') {
      throw new Error('Only TXT documents are supported in this milestone.');
    }

    const source = new File(request.sourceUri);
    const sourceText = await source.text();
    assertReadableTxt(sourceText);

    const normalizedText = normalizeText(sourceText);
    const chunks = chunkText(normalizedText, CHUNK_CHARACTER_LIMIT);
    const contentHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      normalizedText
    );
    const documentId = Crypto.randomUUID();
    const managedSourcePath = normalizeManagedRelativePath(`documents/${documentId}.txt`);
    const managedSource = getManagedFile(managedSourcePath);

    ensureManagedStorageLayout();
    await source.copy(managedSource);

    const database = await getDatabase();
    const timestamp = new Date().toISOString();

    try {
      await database.withTransactionAsync(async () => {
        await database.runAsync(
          `INSERT INTO documents (
            id, title, source_file_path, source_format, content_hash, language,
            generation_status, created_at, updated_at
          ) VALUES (?, ?, ?, 'txt', ?, ?, 'pending', ?, ?)`,
          documentId,
          request.title.trim() || 'Untitled document',
          managedSourcePath,
          contentHash,
          request.language,
          timestamp,
          timestamp
        );

        for (const [sequenceIndex, text] of chunks.entries()) {
          const textHash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            text
          );
          await database.runAsync(
            `INSERT INTO audio_chunks (
              id, document_id, sequence_index, text, text_hash, generation_status,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`,
            Crypto.randomUUID(),
            documentId,
            sequenceIndex,
            text,
            textHash,
            timestamp,
            timestamp
          );
        }
      });
    } catch (error) {
      managedSource.delete();
      throw error;
    }

    return { contentHash, documentId, managedSourcePath };
  }

  async listDocuments(): Promise<readonly DocumentSummary[]> {
    const database = await getDatabase();
    return database.getAllAsync<DocumentSummary>(
      `SELECT
        documents.id AS id,
        documents.title AS title,
        documents.created_at AS createdAt,
        COUNT(audio_chunks.id) AS totalChunks,
        SUM(CASE WHEN audio_chunks.generation_status = 'completed' THEN 1 ELSE 0 END)
          AS completedChunks
      FROM documents
      LEFT JOIN audio_chunks ON audio_chunks.document_id = documents.id
      GROUP BY documents.id
      ORDER BY documents.created_at DESC`
    );
  }
}

export const documentService: DocumentService = new ExpoDocumentService();
