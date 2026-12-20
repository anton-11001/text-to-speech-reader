import * as SQLite from 'expo-sqlite';

import { migrateDatabase } from '@/storage/migrations';

const DATABASE_NAME = 'text-to-speech-reader.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

async function openAndInitializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.execAsync('PRAGMA foreign_keys = ON;');
  await migrateDatabase(database);
  return database;
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  databasePromise ??= openAndInitializeDatabase();
  return databasePromise;
}
