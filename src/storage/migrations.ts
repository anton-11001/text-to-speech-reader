import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_VERSION = 1;

export type Migration = {
  version: number;
  name: string;
  sql: string;
};

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'initial-library-schema',
    sql: `
      CREATE TABLE documents (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        source_file_path TEXT NOT NULL,
        source_format TEXT NOT NULL CHECK (source_format IN ('txt', 'epub', 'pdf')),
        content_hash TEXT NOT NULL,
        language TEXT NOT NULL,
        generation_status TEXT NOT NULL CHECK (
          generation_status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')
        ),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE audio_chunks (
        id TEXT PRIMARY KEY NOT NULL,
        document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        sequence_index INTEGER NOT NULL CHECK (sequence_index >= 0),
        text TEXT NOT NULL,
        text_hash TEXT NOT NULL,
        audio_file_path TEXT,
        duration_ms INTEGER CHECK (duration_ms IS NULL OR duration_ms >= 0),
        file_size_bytes INTEGER CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
        voice_id TEXT,
        generation_status TEXT NOT NULL CHECK (
          generation_status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')
        ),
        error_message TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE (document_id, sequence_index)
      );

      CREATE TABLE playback_state (
        document_id TEXT PRIMARY KEY NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        chunk_id TEXT REFERENCES audio_chunks(id) ON DELETE SET NULL,
        position_ms INTEGER NOT NULL DEFAULT 0 CHECK (position_ms >= 0),
        playback_speed REAL NOT NULL DEFAULT 1.0 CHECK (playback_speed > 0),
        updated_at TEXT NOT NULL
      );

      CREATE TABLE application_settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX documents_generation_status_idx
        ON documents(generation_status);
      CREATE INDEX audio_chunks_document_status_idx
        ON audio_chunks(document_id, generation_status);
    `,
  },
] as const;

export function getPendingMigrations(currentVersion: number): readonly Migration[] {
  if (!Number.isInteger(currentVersion) || currentVersion < 0) {
    throw new Error(`Invalid database version: ${currentVersion}`);
  }
  if (currentVersion > DATABASE_VERSION) {
    throw new Error(
      `Database version ${currentVersion} is newer than supported version ${DATABASE_VERSION}.`
    );
  }

  return MIGRATIONS.filter((migration) => migration.version > currentVersion);
}

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (const migration of getPendingMigrations(currentVersion)) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.sql);
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    });
  }
}
