import type { TableDefinition } from '../types'

import fullCsv from './recordChangesFull.csv?raw'
import smallCsv from './recordChangesSmall.csv?raw'

const columns = {
	change_id: 'number',
	table_name: 'string',
	row_key: 'string',
	field_name: 'string',
	old_value: 'string',
	new_value: 'string',
	actor_e_id: 'number',
	changed_at: 'date',
	change_kind: 'string',
	source: 'string',
} as const

const table: TableDefinition = {
	name: 'record_changes',
	columns,
	createTableSql: `CREATE TABLE record_changes (
		change_id INTEGER PRIMARY KEY,
		table_name TEXT NOT NULL,
		row_key TEXT NOT NULL,
		field_name TEXT NOT NULL,
		old_value TEXT,
		new_value TEXT,
		actor_e_id INTEGER NOT NULL,
		changed_at TEXT NOT NULL,
		change_kind TEXT NOT NULL,
		source TEXT NOT NULL,
		FOREIGN KEY (actor_e_id) REFERENCES employees(e_id)
	);`,
	csvBySize: {
		full: fullCsv,
		small: smallCsv,
	},
}

export default table
