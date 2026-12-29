import { getVoices, type Voice } from 'expo-tts-file';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { db, refresh, subscribe, type Book } from './library';

export async function offlineVoices() {
  return (await getVoices())
    .filter((voice) => !voice.requiresNetwork && !voice.notInstalled)
    .sort((a, b) => a.language.localeCompare(b.language) || a.name.localeCompare(b.name));
}

export function useVoices() {
  const [list, setList] = useState<Voice[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    const requestState = { revision: 0 };

    function load() {
      const request = ++requestState.revision;

      offlineVoices()
        .then((voices) => {
          if (request === requestState.revision) {
            setError(undefined);
            setList(voices);
          }
        })
        .catch((cause: unknown) => {
          if (request === requestState.revision) {
            setError(String(cause));
          }
        });
    }

    load();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        load();
      }
    });

    return () => {
      requestState.revision++;
      listener.remove();
    };
  }, []);

  return { list, error };
}

function defaults() {
  return db.getFirstSync<Pick<Book, 'language' | 'voice'>>(
    'SELECT language,voice FROM preferences WHERE id=1',
  );
}

const settings = { preference: defaults() };

function value() {
  return settings.preference;
}

export function useDefaults() {
  return useSyncExternalStore(subscribe, value);
}

export function choose(voice: Voice, book?: Book) {
  if (book) {
    db.runSync(
      "UPDATE books SET language=?,voice=? WHERE id=? AND state IN ('preview','failed')",
      voice.language,
      voice.identifier,
      book.id,
    );
  } else {
    db.runSync(
      'UPDATE preferences SET language=?,voice=? WHERE id=1',
      voice.language,
      voice.identifier,
    );
    settings.preference = defaults();
  }

  refresh();
}

export function submit(book: Book, voice: Voice) {
  db.runSync(
    "UPDATE books SET state='queued', language=?,voice=?,error=NULL, ordering=(SELECT MAX(ordering)+1 FROM books) WHERE id=? AND state IN ('preview','failed') AND total>0",
    voice.language,
    voice.identifier,
    book.id,
  );
  refresh();
}
