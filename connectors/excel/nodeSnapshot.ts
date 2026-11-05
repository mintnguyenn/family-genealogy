import { DatabaseSync } from 'node:sqlite'

import {
  BatchChangesError,
  type SqlDriver,
  type SqlValue
} from '../local/driver'

/** A fresh, in-memory copy per operation. The workbook is the only persistent store. */
export function openSnapshot(): SqlDriver & { close(): void } {
  const db = new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys = ON; PRAGMA case_sensitive_like = ON')
  return {
    async query(sql, params) {
      return db.prepare(sql).all(...params) as Record<string, SqlValue>[]
    },
    async batch(statements) {
      db.exec('BEGIN')
      try {
        const prepared = new Map<string, ReturnType<typeof db.prepare>>()
        for (const [
          index,
          { sql, params = [], changes }
        ] of statements.entries()) {
          const statement = prepared.get(sql) ?? db.prepare(sql)
          prepared.set(sql, statement)
          const done = statement.run(...params)
          if (changes !== undefined && done.changes !== changes)
            throw new BatchChangesError(index, changes, Number(done.changes))
        }
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
    close: () => db.close()
  }
}
