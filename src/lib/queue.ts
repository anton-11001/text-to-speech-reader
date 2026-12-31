import { cancelAll } from 'expo-tts-file';
import { AppState } from 'react-native';

import { audioFolder, render } from './conversion';
import { db, folder, problem, refresh, subscribe, type Book } from './library';
import { stop } from './playback';

interface Attempt {
  id: number;
  cancellation?: Promise<unknown>;
}
const worker: { active: Attempt | undefined } = { active: undefined };

export function remove(id: number, action: 'removing' | 'deleting') {
  try {
    if (
      !db.runSync(
        action === 'deleting'
          ? "UPDATE books SET state='deleting' WHERE id=?"
          : "UPDATE books SET state='removing' WHERE id=? AND state IN ('ready','failed','queued','generating','removing')",
        id,
      ).changes
    ) {
      return;
    }

    if (worker.active?.id === id && !worker.active.cancellation) {
      worker.active.cancellation = cancelAll().catch(problem);
    }

    stop(id);
    const dir = action === 'deleting' ? folder(id) : audioFolder(id);

    if (dir.exists) {
      dir.delete();
    }

    if (action === 'deleting') {
      db.runSync('DELETE FROM books WHERE id=?', id);

      return;
    }

    db.withTransactionSync(() => {
      db.runSync('DELETE FROM recordings WHERE book=?', id);
      db.runSync(
        "UPDATE books SET state='preview',completed=0,duration=0,error=NULL,position=0,ordering=0 WHERE id=?",
        id,
      );
    });
  } catch (cause) {
    problem(cause);
  } finally {
    refresh();
  }
}

async function work() {
  if (worker.active) {
    return;
  }

  const job = db.getFirstSync<Book>(
    "SELECT * FROM books WHERE state IN ('generating','queued') ORDER BY state,ordering,id LIMIT 1",
  );

  if (!job) {
    return;
  }

  const attempt: Attempt = { id: job.id };

  if (job.state === 'queued') {
    db.runSync(
      "UPDATE books SET state='generating',completed=0,duration=0,error=NULL WHERE id=?",
      job.id,
    );
  }

  worker.active = attempt;
  try {
    refresh();
    await render(job, () => !attempt.cancellation);
  } catch (cause) {
    db.runSync(
      "UPDATE books SET state='failed',error=? WHERE id=? AND state='generating'",
      String(cause),
      job.id,
    );
  } finally {
    await attempt.cancellation;
    worker.active = undefined;
  }

  refresh();
}

export function startWorker() {
  function wake() {
    work().catch(problem);
  }

  for (const book of db.getAllSync<Book>(
    "SELECT id,state FROM books WHERE state IN ('removing','deleting')",
  )) {
    remove(book.id, book.state === 'deleting' ? 'deleting' : 'removing');
  }

  const unsubscribe = subscribe(wake);
  const listener = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      wake();
    }
  });

  wake();

  return () => {
    unsubscribe();
    listener.remove();
  };
}
