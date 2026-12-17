import type { Database } from '@sqlvalley/sqljs'

const readOnlyDatabases = new WeakSet<Database>()

export function makeDatabaseReadOnly(database: Database) {
	database.run('PRAGMA query_only = ON')
	readOnlyDatabases.add(database)
}

export function runWithDatabasePolicy<T>(database: Database, query: string, readOnly: boolean, run: () => T): T {
	// If writes are allowed, just run the query.
	const alreadyReadOnly = readOnlyDatabases.has(database)
	if (!readOnly && !alreadyReadOnly) return run()

	// If there are any writes, throw an error.
	let atStatementStart = true
	for (const [token] of query.matchAll(/--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]|[\w\u0080-\uFFFF]+|[^\s]/g)) {
		if (token.startsWith('--') || token.startsWith('/*')) continue
		if (token === ';') {
			atStatementStart = true
			continue
		}
		if (atStatementStart && !/^(SELECT|WITH|VALUES)$/i.test(token)) throw new Error('Only read-only queries are allowed.')
		atStatementStart = false
	}

	// If the database is read-only, run the query.
	if (alreadyReadOnly) return run()

	// The database isn't read-only but this query should. Briefly turn read-only on.
	database.run('PRAGMA query_only = ON')
	try {
		return run()
	} finally {
		database.run('PRAGMA query_only = OFF')
	}
}
