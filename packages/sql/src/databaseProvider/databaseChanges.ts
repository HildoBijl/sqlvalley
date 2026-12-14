import { useSyncExternalStore } from 'react'

import type { Database } from '@sqlvalley/sqljs'

// Set up a storage variable to track database changes.
interface DatabaseChangeTracker {
	revision: number
	listeners: Set<() => void>
}
const changeTrackersByDatabase = new WeakMap<Database, DatabaseChangeTracker>()

// Allow for the tracking of changes for the given database.
export function enableDatabaseChangeTracking(database: Database) {
	changeTrackersByDatabase.set(database, { revision: 0, listeners: new Set() })
}

// Subscribe to changes on a tracked database.
export function useDatabaseRevision(database: Database | undefined) {
	const changeTracker = database && changeTrackersByDatabase.get(database)
	return useSyncExternalStore(listener => {
		changeTracker?.listeners.add(listener)
		return () => { changeTracker?.listeners.delete(listener) }
	}, () => changeTracker?.revision ?? 0)
}

// Run a function and, if this changes the database, notify the change listeners. Return the function output.
export function trackDatabaseChanges<T>(database: Database, run: () => T): T {
	const changeTracker = changeTrackersByDatabase.get(database)
	if (!changeTracker) return run()
	const before = readChangeCounters(database)
	try {
		return run()
	} finally {
		if (readChangeCounters(database) !== before) {
			changeTracker.revision++
			changeTracker.listeners.forEach(listener => listener())
		}
	}
}

// Get the number of changes that occurred within the given database.
function readChangeCounters(database: Database) {
	return JSON.stringify(database.exec('SELECT total_changes(); PRAGMA main.schema_version'))
}

