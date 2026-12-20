import { MANAGED_STORAGE_ROOT, normalizeManagedRelativePath } from '@/storage/managed-paths';

describe('managed storage paths', () => {
  test.each([
    'documents/document-1/source.txt',
    'documents/document_2/audio/chunk-0001.m4a',
    'documents/abc.tmp/attempt.partial',
  ])('accepts a safe application-owned path: %s', (path) => {
    expect(normalizeManagedRelativePath(path)).toBe(path);
  });

  test.each([
    '',
    '/absolute/path',
    '../outside',
    'documents/../outside',
    'documents//source.txt',
    'documents\\source.txt',
    'file:///external/source.txt',
    'documents/source file.txt',
  ])('rejects a path that could escape or blur ownership: %s', (path) => {
    expect(() => normalizeManagedRelativePath(path)).toThrow();
  });

  test('uses a stable application data root', () => {
    expect(MANAGED_STORAGE_ROOT).toBe('text-to-speech-reader');
  });
});
