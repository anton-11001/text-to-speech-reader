import {
  createAudioPlaylist,
  setAudioModeAsync,
  type AudioPlaylist,
  type AudioPlaylistStatus,
} from 'expo-audio';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { segment, type Recording } from './conversion';
import { db, problem, refresh, subscribe as onLibraryChange, type Book } from './library';

interface Session {
  book: Book;
  tracks: Recording[];
  player: AudioPlaylist;
  position: number;
  playing: boolean;
  seeking: boolean;
  saved: number;
  title: string;
}
const playback: { session: Session | undefined; speed: number } = {
  session: undefined,
  speed: db.getFirstSync<{ speed: number }>('SELECT speed FROM preferences WHERE id=1')?.speed ?? 1,
};

function snapshot() {
  if (!playback.session) {
    return undefined;
  }

  const { book, position, playing, seeking } = playback.session;

  return {
    id: book.id,
    duration: book.duration,
    position,
    playing,
    seeking,
    speed: playback.speed,
  };
}

const store = { view: snapshot() };
const listeners = new Set<() => void>();

function update() {
  store.view = snapshot();
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function current() {
  return store.view;
}

export function usePlayback() {
  return useSyncExternalStore(subscribe, current);
}

export function usePlaybackId() {
  return useSyncExternalStore(subscribe, () => current()?.id);
}

function save(s: Session) {
  try {
    db.runSync("UPDATE books SET position=? WHERE id=? AND state='ready'", s.position, s.book.id);
    s.saved = s.position;
    refresh();
  } catch (cause) {
    problem(cause);
  }
}

export function stop(id?: number) {
  const previous = playback.session;

  if (!previous || (id !== undefined && previous.book.id !== id)) {
    return;
  }

  playback.session = undefined;
  save(previous);
  previous.player.pause();
  previous.player.clearLockScreenControls();
  previous.player.destroy();
  update();
}

function controls(s: Session) {
  s.player.setActiveForLockScreen(
    true,
    { title: s.title },
    {
      showPreviousTrack: false,
      showNextTrack: false,
      showSeekBackward: true,
      showSeekForward: true,
      seekBackwardIntervalSeconds: 15,
      seekForwardIntervalSeconds: 15,
    },
  );
}

function recordingFiles(book: Book) {
  const tracks = db.getAllSync<Recording>(
    'SELECT * FROM recordings WHERE book=? ORDER BY seq',
    book.id,
  );

  if (tracks.length !== book.total || !tracks.length) {
    return undefined;
  }

  const sources: string[] = [];

  for (const [index, track] of tracks.entries()) {
    const file = segment(book.id, index);

    if (track.seq !== index || !file.exists || !file.size) {
      return undefined;
    }

    sources.push(file.uri);
  }

  return { tracks, sources };
}

function missingAudio(book: Book) {
  const reason =
    'Recording incomplete. Open this book in Library and tap Retry to recreate the missing audio.';

  db.runSync(
    "UPDATE books SET state='failed',error=? WHERE id=? AND state='ready'",
    reason,
    book.id,
  );
  refresh();
  problem(new Error(book.title + '\n\n' + reason));
}

function failed() {
  const book = playback.session?.book;

  stop();
  try {
    if (book && !recordingFiles(book)) {
      missingAudio(book);

      return;
    }

    problem(new Error('Could not play this recording. Try opening it again.'));
  } catch (cause) {
    problem(cause);
  }
}

function statusChanged(s: Session, status: AudioPlaylistStatus) {
  if (playback.session !== s) {
    return;
  }

  if ('error' in status && status.error) {
    failed();

    return;
  }

  if (s.seeking) {
    return;
  }

  const track = s.tracks[status.currentIndex];

  if (!track) {
    return;
  }

  const paused = s.playing && !status.playing;

  s.playing = status.playing;
  const finished = status.didJustFinish || (!s.playing && s.position === s.book.duration);

  s.position = finished
    ? s.book.duration
    : Math.min(s.book.duration, track.start + Math.max(0, status.currentTime));
  update();

  if (status.didJustFinish) {
    s.player.clearLockScreenControls();
  }

  if (paused || status.didJustFinish || Math.abs(s.position - s.saved) >= 5) {
    save(s);
  }
}

export async function seek(seconds: number, play = false) {
  const s = playback.session;

  if (!s || s.seeking) {
    return;
  }

  const target = Math.max(0, Math.min(seconds, s.book.duration));
  const wasFinished = s.position === s.book.duration;
  const track = s.tracks.findLast((item) => item.start <= target);

  if (!track) {
    return;
  }

  s.seeking = true;
  update();
  try {
    if (target === s.book.duration) {
      s.player.pause();
    }

    if (s.player.currentIndex !== track.seq) {
      s.player.skipTo(track.seq);
    }

    await s.player.seekTo(target - track.start);

    if (playback.session !== s) {
      return;
    }

    s.position = target;
    s.seeking = false;

    if (target === s.book.duration) {
      s.player.clearLockScreenControls();
    } else if (wasFinished || play) {
      controls(s);
    }

    if (play) {
      s.player.play();
    }

    s.playing = s.player.playing;
    save(s);
    update();
  } catch {
    if (playback.session === s) {
      failed();
    }
  }
}

export function toggle() {
  const s = playback.session;

  if (!s || s.seeking) {
    return;
  }

  if (s.playing) {
    s.player.pause();
    save(s);
  } else if (s.position >= s.book.duration) {
    seek(0, true).catch(problem);
  } else {
    s.player.play();
  }
}

export function changeSpeed(value: number) {
  try {
    db.runSync('UPDATE preferences SET speed=? WHERE id=1', value);
    playback.speed = value;

    if (playback.session) {
      playback.session.player.playbackRate = value;
    }

    update();
  } catch (cause) {
    problem(cause);
  }
}

export function openBook(book: Book) {
  if (book.state !== 'ready') {
    return false;
  }

  if (playback.session?.book.id === book.id) {
    if (!playback.session.playing) {
      toggle();
    }

    return true;
  }

  try {
    const files = recordingFiles(book);

    if (!files) {
      missingAudio(book);

      return false;
    }

    stop();
    const { tracks, sources } = files;
    const player = createAudioPlaylist({ sources });
    const position = book.position >= book.duration ? 0 : book.position;
    const s: Session = {
      book,
      tracks,
      position,
      player,
      title: book.title,
      playing: false,
      seeking: false,
      saved: position,
    };

    playback.session = s;
    player.playbackRate = playback.speed;
    player.addListener('playlistStatusUpdate', (status) => {
      statusChanged(s, status);
    });
    seek(position, true).catch(problem);

    return true;
  } catch (cause) {
    stop(book.id);
    problem(cause);

    return false;
  }
}

export function watchPlayback() {
  setAudioModeAsync({ shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(problem);
  const unsubscribe = onLibraryChange(() => {
    const s = playback.session;

    if (!s) {
      return;
    }

    const title = db.getFirstSync<{ title: string }>(
      'SELECT title FROM books WHERE id=?',
      s.book.id,
    )?.title;

    if (title && title !== s.title) {
      s.title = title;
      s.player.updateLockScreenMetadata({ title });
    }
  });
  const listener = AppState.addEventListener('change', (state) => {
    if (state !== 'active' && playback.session) {
      save(playback.session);
    }
  });

  return () => {
    unsubscribe();
    listener.remove();
    stop();
  };
}
