import { DATABASE_VERSION, getPendingMigrations, MIGRATIONS } from '@/storage/migrations';

describe('database migrations', () => {
  test('starts with one ordered initial migration', () => {
    expect(MIGRATIONS.map(({ version }) => version)).toEqual([1]);
    expect(DATABASE_VERSION).toBe(1);
  });

  test('returns all migrations for a new database', () => {
    expect(getPendingMigrations(0)).toEqual(MIGRATIONS);
  });

  test('leaves a current database unchanged', () => {
    expect(getPendingMigrations(DATABASE_VERSION)).toEqual([]);
  });

  test.each([-1, 1.5, DATABASE_VERSION + 1])(
    'rejects an unsupported database version: %s',
    (version) => {
      expect(() => getPendingMigrations(version)).toThrow();
    }
  );

  test('initial schema protects document/chunk ownership and ordering', () => {
    const [initialMigration] = MIGRATIONS;
    expect(initialMigration).toBeDefined();
    if (!initialMigration) {
      throw new Error('Expected the initial database migration to exist.');
    }

    const initialSql = initialMigration.sql;
    expect(initialSql).toContain('REFERENCES documents(id) ON DELETE CASCADE');
    expect(initialSql).toContain('UNIQUE (document_id, sequence_index)');
    expect(initialSql).toContain('CHECK (sequence_index >= 0)');
  });
});
