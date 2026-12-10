import { type TableKey, allTableKeys } from '@sqlvalley/mock-data'
import { type TableIntroductions, buildTablesIntroducedByModule, getAvailableTableKeys as resolveAvailableTableKeys } from '@sqlvalley/sql-exercises'

import { type ModuleId, moduleTree } from '../moduleDefinition'

// Tables become accessible at their introduction modules and in dependent modules.
const tableIntroductions: TableIntroductions<TableKey, ModuleId> = {
	// Company internals.
	departments: 'database',
	employees: 'database',
	contracts: ['sql','relational-algebra','datalog'],
	allocations: ['join-and-decomposition', 'dl-check-rule-safety'],

	// Financials.
	expenses: 'data-types',
	quarterlyPerformance: 'aggregation',

	// Sales.
	accounts: 'database-keys',
	products: 'foreign-key',
	transactions: 'projection-and-filtering',

	// Audit evidence.
	recordChanges: 'write-multi-step-query',
}

// Invert the table introductions to find which module introduces which tables.
export const tablesIntroducedByModule = buildTablesIntroducedByModule({ moduleTree, tableIntroductions, tableKeys: allTableKeys })

// Determine which module may access which tables.
export function getAvailableTableKeys(moduleId: string): TableKey[] {
	return resolveAvailableTableKeys({ moduleId, moduleTree, tablesIntroducedByModule })
}
