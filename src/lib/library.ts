import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { openDatabaseSync } from 'expo-sqlite';
import { useSyncExternalStore } from 'react';
import { Alert } from 'react-native';

export interface Book {
  id: number;
  title: string;
  type: 'pdf' | 'txt';
  bytes: number;
  state:
    | 'importing'
    | 'imported'
    | 'extracting'
    | 'preview'
    | 'queued'
    | 'generating'
    | 'removing'
    | 'deleting'
    | 'ready'
    | 'failed';
  completed: number;
  queuePosition?: number | null;
  duration: number;
  position: number;
  language: string | null;
  voice: string | null;
  preview: string | null;
  error: string | null;
  total: number;
}

export const db = openDatabaseSync('library.db');
db.execSync(`
 PRAGMA foreign_keys = ON;
 CREATE TABLE IF NOT EXISTS books (
 id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, type TEXT NOT NULL,
 bytes INTEGER NOT NULL, state TEXT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS parts (
 book INTEGER REFERENCES books(id) ON DELETE CASCADE, seq INTEGER, text TEXT NOT NULL,
 PRIMARY KEY(book, seq)
 );
 UPDATE books SET state='imported' WHERE state='extracting';
 CREATE TABLE IF NOT EXISTS preferences (id INTEGER PRIMARY KEY, language TEXT, voice TEXT);
 INSERT OR IGNORE INTO preferences(id) VALUES (1);
 CREATE TABLE IF NOT EXISTS recordings (
 book INTEGER REFERENCES books(id) ON DELETE CASCADE, seq INTEGER, voice TEXT NOT NULL,
 language TEXT NOT NULL, duration REAL NOT NULL, start REAL NOT NULL, checksum TEXT NOT NULL,
 PRIMARY KEY(book, seq)
 );
`);

function columns(table: string, fields: Record<string, string>) {
  const existing = db.getAllSync<{ name: string }>('PRAGMA table_info(' + table + ')');

  for (const [name, type] of Object.entries(fields)) {
    if (!existing.some((item) => item.name === name)) {
      db.execSync('ALTER TABLE ' + table + ' ADD COLUMN ' + name + ' ' + type);
    }
  }
}

columns('books', {
  preview: 'TEXT',
  error: 'TEXT',
  total: 'INTEGER NOT NULL DEFAULT 0',
  language: 'TEXT',
  voice: 'TEXT',
  completed: 'INTEGER NOT NULL DEFAULT 0',
  duration: 'REAL NOT NULL DEFAULT 0',
  ordering: 'INTEGER NOT NULL DEFAULT 0',
  position: 'REAL NOT NULL DEFAULT 0',
});
columns('preferences', { speed: 'REAL NOT NULL DEFAULT 1' });

const listeners = new Set<() => void>();

function readLibrary() {
  return db.getAllSync<Book>(`
    WITH waiting AS (
      SELECT id, row_number() OVER (ORDER BY ordering, id) AS queuePosition
      FROM books WHERE state='queued'
    )
    SELECT books.*, waiting.queuePosition FROM books LEFT JOIN waiting USING (id)
    WHERE state != 'importing' ORDER BY books.id DESC
  `);
}

const cache = { books: readLibrary() };

export function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function snapshot() {
  return cache.books;
}

export function useLibrary() {
  return useSyncExternalStore(subscribe, snapshot);
}

export function refresh() {
  cache.books = readLibrary();
  for (const listener of listeners) {
    listener();
  }
}

export function problem(cause: unknown) {
  Alert.alert('Could not finish', cause instanceof Error ? cause.message : String(cause));
}

export function folder(id: number) {
  return new Directory(Paths.document, 'book-' + id.toString());
}

export function source(book: Pick<Book, 'type' | 'id'>) {
  return new File(folder(book.id), 'source.' + book.type);
}

function discardImport(id: number) {
  const dir = folder(id);

  if (dir.exists) {
    dir.delete();
  }

  db.runSync("DELETE FROM books WHERE id=? AND state='importing'", id);
}

for (const { id } of db.getAllSync<Book>("SELECT id FROM books WHERE state='importing'")) {
  try {
    discardImport(id);
  } catch (cause) {
    problem(cause);
  }
}

export async function importBook() {
  const result = await getDocumentAsync({
    type: ['text/plain', 'application/pdf'],
    copyToCacheDirectory: true,
  });

  if (result.canceled) {
    return;
  }

  const asset = result.assets[0];

  if (!asset) {
    throw new Error('Choose a local file.');
  }

  const input = new File(asset.uri);
  const cacheFolder = new Directory(Paths.cache, 'DocumentPicker');
  const cached = input.parentDirectory.uri === cacheFolder.uri;

  try {
    return await saveDocument(asset.name, input, cached);
  } finally {
    if (cached && input.parentDirectory.uri === cacheFolder.uri && input.exists) {
      input.delete();
    }
  }
}

async function saveDocument(name: string, input: File, cached: boolean) {
  const type = name.split('.').pop()?.toLowerCase();

  if (!name.includes('.') || (type !== 'txt' && type !== 'pdf')) {
    throw new Error('Choose a TXT or PDF file.');
  }

  if (!input.exists) {
    throw new Error('File unavailable. Choose a local copy.');
  }

  const bytes = input.size;

  if (!cached && bytes > Paths.availableDiskSpace) {
    throw new Error('Free up space before importing this file.');
  }

  const title = name.slice(0, -4).trim() || name;
  const { lastInsertRowId: id } = db.runSync(
    "INSERT INTO books(title,type,bytes,state) VALUES (?,?,?,'importing')",
    title,
    type,
    bytes,
  );

  try {
    folder(id).create();
    const copy = source({ id, type });

    if (cached) {
      await input.move(copy);
    } else {
      await input.copy(copy);
    }

    if (!copy.exists || copy.size !== bytes) {
      throw new Error('Incomplete copy. Check free space and try again.');
    }

    db.runSync("UPDATE books SET state='imported' WHERE id=?", id);
  } catch (cause) {
    discardImport(id);
    throw cause;
  }

  refresh();

  return id;
}

export function rename(id: number, title: string) {
  if (!title.trim()) {
    throw new Error('Enter a title.');
  }

  db.runSync('UPDATE books SET title=? WHERE id=?', title.trim(), id);
  refresh();
}

export function size(bytes: number) {
  return bytes < 1024
    ? bytes.toString() + ' B'
    : bytes < 1048576
      ? (bytes / 1024).toFixed(1) + ' KB'
      : (bytes / 1048576).toFixed(1) + ' MB';
}
