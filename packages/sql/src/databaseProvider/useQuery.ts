import { useEffect, useState } from 'react'

import type { DatabaseHandle, QueryResult } from './types'
import { type QueryExecutionResult, executeQuery } from './executeQuery'

interface QueryResultState {
	database: DatabaseHandle['database']
	query: string | undefined
	maxRows?: number
	results?: QueryExecutionResult[]
	error?: Error
}

// Use an existing database handle to run a query on and get its results.
export function useQuery({ database, loading, error }: DatabaseHandle, query: string | undefined, maxRows?: number) {
	const [queryResultState, setQueryResultState] = useState<QueryResultState>()

	// Run the query whenever the database or query string changes.
	useEffect(() => {
		if (!database || !query) return
		try {
			setQueryResultState({ database, query, maxRows, results: executeQuery(database, query, { maxRows }) })
		} catch (error) {
			setQueryResultState({ database, query, maxRows, error: error instanceof Error ? error : new Error(String(error)) })
		}
	}, [database, query, maxRows])

	// Return whatever is stored, either the query result or the error.
	const current = database && query && queryResultState?.database === database && queryResultState.query === query && queryResultState.maxRows === maxRows ? queryResultState : undefined
	return {
		loading: loading || Boolean(database && query && !current),
		error: error ?? current?.error,
		results: current?.results,
	}
}

export function useQueryResults(...args: Parameters<typeof useQuery>) {
	return useQuery(...args).results
}

export function useQueryResult(...args: Parameters<typeof useQuery>): QueryResult | undefined {
	return useQueryResults(...args)?.[0]
}
