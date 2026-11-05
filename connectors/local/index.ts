// connectors/local — the data source of the desktop and mobile app: a SQLite file on the device.

import { withSamplePhotos } from '../sampleFiles'
import type { Connector } from '../types'
import type { SqlDriver } from './driver'
import { createLocalFiles, type FileDriver } from './files'
import { createLocalGateway } from './gateway'
import { createLocalProcedures } from './procedures'
import { createLocalQueries } from './queries'

export {
  BatchChangesError,
  type SqlDriver,
  type SqlStatement,
  type SqlValue
} from './driver'
export { createLocalFiles, type FileDriver } from './files'
export { createLocalGateway } from './gateway'
export { memoryFileDriver } from './memoryFileDriver'
export { migrate } from './migrate'
export { createLocalProcedures } from './procedures'
export { createLocalQueries } from './queries'

/** An isolated database for connector and service tests. */
export function createLocalConnector(
  sql: SqlDriver,
  files: FileDriver
): Connector {
  return {
    gateway: createLocalGateway(sql),
    queries: createLocalQueries(sql),
    files: withSamplePhotos(createLocalFiles(files)),
    procedures: createLocalProcedures(sql)
  }
}
