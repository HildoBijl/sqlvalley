import { useState } from 'react'
import { Box, Button } from '@mui/material'
import { AccountTree, Refresh } from '@mui/icons-material'

import { type DatabaseHandle, useDatabaseRevision, useQuery } from '@sqlvalley/sql'
import { DatasetSizeSelector } from '@sqlvalley/sql-exercises'

import { SchemaDialog } from './viewSchema'
import { TableDataView } from './TableDataView'

export function DataExplorer({ database }: { database: DatabaseHandle }) {
	// Track whether the "view schema" dialog is open.
	const [schemaOpen, setSchemaOpen] = useState(false)
	
	// Track whether the database has changed at any point since its creation.
	const databaseChanged = useDatabaseRevision(database.database) > 0

	// Set up a state to track the selected table.
	const [selectedTable, setSelectedTable] = useState('')
	const tableList = useQuery(database, "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT GLOB 'sqlite_*' ORDER BY name")
	const tableNames = tableList.results?.[0]?.values.map(([name]) => String(name)) ?? []
	const activeTable = tableNames.includes(selectedTable) ? selectedTable : tableNames[0]

	// Load the table from the right database.
	const { results, error, loading } = useQuery(database, activeTable ? 'SELECT * FROM "' + activeTable.replace(/"/g, '""') + '"' : undefined, 1000)

	// Render the Data Explorer.
	return <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
		<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
			<DatasetSizeSelector />
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
				{databaseChanged && <Button variant="outlined" startIcon={<Refresh />} onClick={database.reset}>Reset database</Button>}
				<Button variant="outlined" startIcon={<AccountTree />} onClick={() => setSchemaOpen(true)}>View schema</Button>
			</Box>
		</Box>
		<TableDataView tableNames={tableNames} selectedTable={activeTable ?? ''} onTableSelect={setSelectedTable} result={results?.[0]} loading={tableList.loading || loading} error={tableList.error ?? error} />
		<SchemaDialog open={schemaOpen} onClose={() => setSchemaOpen(false)} database={database} />
	</Box>
}
