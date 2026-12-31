import { FileMode } from 'expo-file-system';
import { getPageCount, extractTextFromPage } from 'expo-pdf-text-extract';

import { db, source, refresh, type Book } from './library';

async function* read(book: Book) {
  const file = source(book);

  if (!file.exists || file.size !== book.bytes) {
    throw new Error('Missing or incomplete copy. Import the file again.');
  }

  if (book.type === 'pdf') {
    const pages = await getPageCount(file.uri);

    for (const page of Array.from({ length: pages }, (_, i) => i + 1)) {
      const text = await extractTextFromPage(file.uri, page);

      if (text.trim()) {
        yield text + '\n';
      }
    }

    return;
  }

  const handle = file.open(FileMode.ReadOnly);

  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const stream = { remaining: book.bytes };

    while (stream.remaining > 0) {
      const bytes = await handle.readBytes(Math.min(32768, stream.remaining));

      if (!bytes.length) {
        throw new Error('Incomplete read.');
      }

      stream.remaining -= bytes.length;
      yield decoder.decode(bytes, { stream: stream.remaining > 0 });
    }
  } finally {
    handle.close();
  }
}

function boundary(text: string) {
  const prefix = text.slice(0, 3200);
  const line = prefix.lastIndexOf('\n');

  if (line >= 0) {
    return line + 1;
  }

  const sentence = Array.from(prefix.matchAll(/[.!?。！？](?=\s|$)/gu)).pop();

  if (sentence) {
    return sentence.index + 1;
  }

  const space = prefix.lastIndexOf(' ');

  if (space >= 0) {
    return space + 1;
  }

  return /[\uD800-\uDBFF]$/u.test(prefix) ? 3199 : 3200;
}

export async function extract(book: Book) {
  const { id } = book;

  if (
    !db.runSync(
      "UPDATE books SET state='extracting',error=NULL WHERE id=? AND state='imported'",
      id,
    ).changes
  ) {
    return;
  }

  refresh();
  try {
    db.runSync('DELETE FROM parts WHERE book=?', id);
    const textState = { buffer: '', preview: '', count: 0 };

    function store(text: string) {
      const value = text.replace(/\r\n?/gu, '\n').trim();

      if (!value) {
        return;
      }

      if (value.includes('\0')) {
        throw new Error('Invalid text.');
      }

      if (textState.preview.length < 650) {
        textState.preview = (textState.preview + '\n' + value)
          .trim()
          .slice(0, 650)
          .replace(/[\uD800-\uDBFF]$/u, '');
      }

      db.runSync('INSERT INTO parts(book,seq,text) VALUES (?,?,?)', id, textState.count++, value);
    }

    for await (const chunk of read(book)) {
      if (!db.getFirstSync("SELECT id FROM books WHERE id=? AND state='extracting'", id)) {
        return;
      }

      textState.buffer += chunk;
      while (textState.buffer.length > 3200) {
        const cut = boundary(textState.buffer);

        store(textState.buffer.slice(0, cut));
        textState.buffer = textState.buffer.slice(cut);
      }
    }

    if (!db.getFirstSync("SELECT id FROM books WHERE id=? AND state='extracting'", id)) {
      return;
    }

    store(textState.buffer);

    if (!textState.count) {
      db.runSync(
        "UPDATE books SET state='imported',error=? WHERE id=? AND state='extracting'",
        book.type === 'pdf'
          ? 'This PDF has no selectable text. Import a PDF with text you can select and copy.'
          : 'This file has no readable text. Import a nonempty UTF-8 text file.',
        id,
      );

      return;
    }

    db.runSync(
      "UPDATE books SET state='preview',preview=?,total=? WHERE id=? AND state='extracting'",
      textState.preview.split(/\n+/u).slice(0, 3).join('\n'),
      textState.count,
      id,
    );
  } catch (cause) {
    const hint =
      book.type === 'pdf'
        ? 'Use an unlocked PDF with selectable text.'
        : 'Choose a nonempty UTF-8 text file.';

    db.runSync(
      "UPDATE books SET state='imported',error=? WHERE id=? AND state='extracting'",
      hint + ' ' + String(cause),
      id,
    );
    db.runSync('DELETE FROM parts WHERE book=?', id);
  } finally {
    refresh();
  }
}
