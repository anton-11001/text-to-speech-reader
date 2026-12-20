const SENTENCE_BOUNDARY = /(?<=[.!?])\s+/u;

export function normalizeText(input: string): string {
  const lines = input
    .replace(/^\uFEFF/u, '')
    .replaceAll('\r\n', '\n')
    .replaceAll('\r', '\n')
    .replaceAll('\u00A0', ' ')
    .split('\n');

  const paragraphs: string[] = [];
  let paragraphLines: string[] = [];

  const finishParagraph = () => {
    if (paragraphLines.length === 0) return;
    paragraphs.push(paragraphLines.join(' '));
    paragraphLines = [];
  };

  for (const line of lines) {
    const normalizedLine = line.replace(/\s+/gu, ' ').trim();
    if (normalizedLine.length === 0) {
      finishParagraph();
    } else {
      paragraphLines.push(normalizedLine);
    }
  }
  finishParagraph();

  return paragraphs.join('\n\n');
}

function splitOverlongToken(token: string, maximumLength: number): string[] {
  const pieces: string[] = [];
  for (let index = 0; index < token.length; index += maximumLength) {
    pieces.push(token.slice(index, index + maximumLength));
  }
  return pieces;
}

function splitSegment(segment: string, maximumLength: number): string[] {
  if (segment.length <= maximumLength) return [segment];

  const chunks: string[] = [];
  let current = '';

  for (const word of segment.split(' ')) {
    const pieces = word.length > maximumLength ? splitOverlongToken(word, maximumLength) : [word];
    for (const piece of pieces) {
      const candidate = current.length === 0 ? piece : `${current} ${piece}`;
      if (candidate.length <= maximumLength) {
        current = candidate;
      } else {
        if (current.length > 0) chunks.push(current);
        current = piece;
      }
    }
  }

  if (current.length > 0) chunks.push(current);
  return chunks;
}

export function chunkText(input: string, maximumLength: number): readonly string[] {
  if (!Number.isInteger(maximumLength) || maximumLength <= 0) {
    throw new RangeError('Chunk limit must be a positive integer.');
  }

  const normalized = normalizeText(input);
  if (normalized.length === 0) {
    throw new Error('Document contains no readable text.');
  }

  const chunks: string[] = [];

  for (const paragraph of normalized.split('\n\n')) {
    let current = '';
    for (const sentence of paragraph.split(SENTENCE_BOUNDARY)) {
      for (const segment of splitSegment(sentence, maximumLength)) {
        const candidate = current.length === 0 ? segment : `${current} ${segment}`;
        if (candidate.length <= maximumLength) {
          current = candidate;
        } else {
          if (current.length > 0) chunks.push(current);
          current = segment;
        }
      }
    }
    if (current.length > 0) chunks.push(current);
  }

  return chunks;
}
