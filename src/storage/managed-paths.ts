import { Directory, File, Paths } from 'expo-file-system';

export const MANAGED_STORAGE_ROOT = 'text-to-speech-reader';

const SAFE_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function normalizeManagedRelativePath(path: string): string {
  if (path.length === 0 || path.includes('\\') || path.startsWith('/')) {
    throw new Error('Managed path must be a non-empty relative POSIX path.');
  }

  const segments = path.split('/');
  if (segments.some((segment) => !SAFE_SEGMENT.test(segment))) {
    throw new Error('Managed path contains an unsafe segment.');
  }

  return segments.join('/');
}

export function getManagedStorageRoot(): Directory {
  return new Directory(Paths.document, MANAGED_STORAGE_ROOT);
}

export function getManagedDirectory(relativePath: string): Directory {
  const segments = normalizeManagedRelativePath(relativePath).split('/');
  return new Directory(getManagedStorageRoot(), ...segments);
}

export function getManagedFile(relativePath: string): File {
  const normalizedPath = normalizeManagedRelativePath(relativePath);
  const segments = normalizedPath.split('/');
  const fileName = segments.pop();

  if (!fileName) {
    throw new Error('Managed file path must include a file name.');
  }

  const parent =
    segments.length === 0
      ? getManagedStorageRoot()
      : new Directory(getManagedStorageRoot(), ...segments);

  return new File(parent, fileName);
}

export function ensureManagedStorageLayout(): void {
  getManagedStorageRoot().create({ idempotent: true, intermediates: true });
  getManagedDirectory('documents').create({ idempotent: true, intermediates: true });
}
