import { chunkText, normalizeText } from '@/services/document/text-processing';

describe('TXT processing', () => {
  test('normalizes whitespace while preserving paragraph boundaries', () => {
    expect(
      normalizeText('\uFEFF First   sentence.\r\nSecond line.\r\n\r\n  Next paragraph!  ')
    ).toBe('First sentence. Second line.\n\nNext paragraph!');
  });

  test('creates deterministic chunks within the requested limit', () => {
    const text =
      'First sentence is short. Second sentence belongs here.\n\nThird paragraph is separate.';

    const firstRun = chunkText(text, 42);
    const secondRun = chunkText(text, 42);

    expect(firstRun).toEqual([
      'First sentence is short.',
      'Second sentence belongs here.',
      'Third paragraph is separate.',
    ]);
    expect(secondRun).toEqual(firstRun);
    expect(firstRun.every((chunk) => chunk.length <= 42)).toBe(true);
  });

  test('splits overlong words without producing empty chunks', () => {
    expect(chunkText('abcdefghijkl', 5)).toEqual(['abcde', 'fghij', 'kl']);
  });

  test('rejects empty content and invalid limits', () => {
    expect(() => chunkText('   ', 100)).toThrow('Document contains no readable text.');
    expect(() => chunkText('Readable', 0)).toThrow('Chunk limit must be a positive integer.');
  });
});
