import type { TableDefinition } from './types'

import departments from './departments'
import employees from './employees'
import contracts from './contracts'
import allocations from './allocations'

import expenses from './expenses'
import quarterlyPerformance from './quarterlyPerformance'

import accounts from './accounts'
import products from './products'
import transactions from './transactions'

import recordChanges from './recordChanges'

export const tableRegistry = {
	// Company internals.
	departments,
	employees,
	contracts,
	allocations,

	// Financials.
	expenses,
	quarterlyPerformance,

	// Sales.
	accounts,
	products,
	transactions,

	// Audit evidence.
	recordChanges,
} satisfies Record<string, TableDefinition>

export type TableKey = keyof typeof tableRegistry
export const tableKeys = Object.keys(tableRegistry) as TableKey[]
