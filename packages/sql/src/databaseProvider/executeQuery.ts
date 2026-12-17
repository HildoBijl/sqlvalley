import type { Database, QueryExecResult } from '@sqlvalley/sqljs'

import { trackDatabaseChanges } from './databaseChanges'
import { runWithDatabasePolicy } from './readOnlyDatabase'

// Unlike SQL.js exec(), keep the column names of SELECTs that return no rows.
export function executeQuery(database: Database, query: string, { maxRows = Infinity, readOnly = false }: { maxRows?: number; readOnly?: boolean } = {}): QueryExecutionResult[] {
	return runWithDatabasePolicy(database, query, readOnly, () => trackDatabaseChanges(database, () => readQueryResults(database, query, maxRows)))
}

function readQueryResults(database: Database, query: string, maxRows: number): QueryExecutionResult[] {
	const results: QueryExecutionResult[] = []
	const statements = database.iterateStatements(query)
	try {
		for (const statement of statements) {
			const result: QueryExecutionResult = { columns: statement.getColumnNames(), values: [] }
			while (statement.step()) {
				if (result.values.length >= maxRows && result.columns.length) {
					result.truncated = true
					break
				}
				result.values.push(statement.get())
			}
			if (result.columns.length) results.push(result)
		}
	} finally {
		// The iterator frees its SQL buffer when exhausted, including after a step error.
		try {
			while (!statements.next().done) {
				// Advancing frees the previous statement without executing the next one.
			}
		} catch {
			// A prepare error also frees the iterator.
		}
	}
	return results
}

export interface QueryExecutionResult extends QueryExecResult {
	truncated?: true
}
