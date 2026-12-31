import { Directory, File } from 'expo-file-system';
import { synthesizeToFile } from 'expo-tts-file';

import { db, folder, refresh, type Book } from './library';
import { offlineVoices } from './voices';

export interface Recording {
  seq: number;
  start: number;
  duration: number;
  checksum: string;
  voice: string;
  language: string;
}

export function audioFolder(id: number) {
  return new Directory(folder(id), 'audio');
}

export function segment(id: number, seq: number) {
  return new File(audioFolder(id), seq.toString() + '.m4a');
}

export async function render(book: Book, current: () => boolean) {
  const { id, total, language, voice } = book;

  if (!voice || !language || !total) {
    throw new Error('Choose a voice before generating.');
  }

  audioFolder(id).create({ idempotent: true });
  const progress = {
    completed: 0,
    elapsed: 0,
    reported: book.state === 'generating' ? book.completed : 0,
  };

  function saveProgress() {
    db.runSync(
      "UPDATE books SET completed=?,duration=? WHERE id=? AND state='generating'",
      progress.completed,
      progress.elapsed,
      id,
    );
    progress.reported = progress.completed;
    refresh();
  }

  while (progress.completed < total) {
    const seq = progress.completed;
    const start = progress.elapsed;

    if (!current()) {
      return;
    }

    const output = segment(id, seq);
    const saved = db.getFirstSync<Recording>(
      'SELECT * FROM recordings WHERE book=? AND seq=?',
      id,
      seq,
    );
    const checkpoint = { duration: saved?.duration };

    const digest = saved && output.exists ? await output.digest('MD5') : null;

    if (!current()) {
      return;
    }

    if (
      saved?.voice !== voice ||
      saved.language !== language ||
      !checkpoint.duration ||
      digest !== saved.checksum
    ) {
      if (seq < progress.reported) {
        saveProgress();
      }

      const part = db.getFirstSync<{ text: string }>(
        'SELECT text FROM parts WHERE book=? AND seq=?',
        id,
        seq,
      );

      if (!part) {
        throw new Error('Missing text. Import the document again.');
      }

      const voices = await offlineVoices();

      if (!current()) {
        return;
      }

      if (!voices.some((v) => v.identifier === voice && v.language === language)) {
        throw new Error('Voice unavailable. Install it in Android settings or choose a new voice.');
      }

      const result = await synthesizeToFile(part.text, { language, voice, format: 'aac' });
      const temp = new File(result.uri);

      try {
        if (!current()) {
          return;
        }

        const duration = result.durationMs / 1000;

        checkpoint.duration = duration;

        if (!(duration > 0) || !temp.size) {
          throw new Error('Speech engine returned empty audio. Check the offline voice.');
        }

        if (output.exists) {
          output.delete();
        }

        temp.moveSync(output);
        const checksum = await output.digest('MD5');

        if (!current()) {
          return;
        }

        if (!output.size || !checksum) {
          throw new Error('Cannot read saved audio. Check free space.');
        }

        db.runSync(
          'INSERT OR REPLACE INTO recordings(book,seq,voice,language,duration,start,checksum) VALUES (?,?,?,?,?,?,?)',
          id,
          seq,
          voice,
          language,
          duration,
          start,
          checksum,
        );
      } finally {
        if (temp.uri === result.uri && temp.exists) {
          temp.delete();
        }
      }
    } else if (saved.start !== start) {
      db.runSync('UPDATE recordings SET start=? WHERE book=? AND seq=?', start, id, seq);
    }

    progress.elapsed += checkpoint.duration;
    progress.completed++;

    if (progress.completed > progress.reported) {
      saveProgress();
    }
  }

  if (current()) {
    db.runSync(
      "UPDATE books SET state='ready',duration=? WHERE id=? AND completed=total AND state='generating'",
      progress.elapsed,
      id,
    );
  }
}
