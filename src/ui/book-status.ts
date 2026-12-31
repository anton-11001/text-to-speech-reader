import type { Book } from '@/lib/library';

export function durationLabel(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours) {
    return hours.toString() + ' hr' + (minutes ? ' ' + minutes.toString() + ' min' : '');
  }

  return minutes ? minutes.toString() + ' min' : 'Less than 1 min';
}

function failureReason(error: string | null, fallback = 'Could not create audio') {
  if (error?.startsWith('Recording incomplete')) {
    return 'Recording incomplete';
  }

  if (/missing text/i.test(error ?? '')) {
    return 'Missing text';
  }

  if (/space|storage|disk full/i.test(error ?? '')) {
    return 'Check available storage';
  }

  if (/voice|speech engine/i.test(error ?? '')) {
    return 'Check offline voice';
  }

  return fallback;
}

export function generationAnnouncement(before: Book['state'], book: Book) {
  if (book.state === 'queued') {
    return 'Waiting in queue';
  }

  if (book.state === 'generating') {
    return 'Creating audio';
  }

  if (book.state === 'ready') {
    return 'Audio ready';
  }

  if (book.state === 'failed' && before !== 'ready') {
    return 'Audio creation failed. ' + failureReason(book.error, 'Retry in Library.');
  }

  if (book.state === 'preview' && (before === 'generating' || before === 'queued')) {
    return 'Audio creation canceled';
  }

  return undefined;
}

export function bookStatus(book: Book) {
  switch (book.state) {
    case 'importing':
      return 'Importing…';
    case 'imported':
      return book.error ? 'Retry preview' : 'Set up audio';
    case 'extracting':
      return 'Reading text…';
    case 'preview':
      return 'Create audio';
    case 'queued':
      return book.queuePosition
        ? 'Waiting in queue · #' + book.queuePosition.toString()
        : 'Waiting in queue';
    case 'generating':
      return book.total > 0
        ? 'Creating audio · ' + Math.floor((book.completed / book.total) * 100).toString() + '%'
        : 'Creating audio…';
    case 'failed':
      return failureReason(book.error) + ' · Retry';
    case 'removing':
      return 'Audio removal failed · Retry';
    case 'deleting':
      return 'Book deletion failed · Retry';
    case 'ready': {
      const action =
        book.position >= book.duration ? 'Replay' : book.position > 0 ? 'Resume' : 'Play';

      return (
        action +
        ' · ' +
        (action === 'Resume'
          ? durationLabel(book.duration - book.position) + ' left'
          : durationLabel(book.duration))
      );
    }
  }
}
