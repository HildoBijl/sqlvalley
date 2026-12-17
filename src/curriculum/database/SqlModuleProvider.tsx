import type { ReactNode } from 'react'

import { SqlModuleProvider as GenericSqlModuleProvider } from '@sqlvalley/sql-exercises'

import { moduleTree } from '../moduleDefinition'
import { tablesIntroducedByModule } from './tableIntroductions'

export function SqlModuleProvider({ moduleId, allowDatabaseWrites, children }: { moduleId: string; allowDatabaseWrites?: boolean; children: ReactNode }) {
	return <GenericSqlModuleProvider moduleId={moduleId} moduleTree={moduleTree} tablesIntroducedByModule={tablesIntroducedByModule} allowDatabaseWrites={allowDatabaseWrites}>
		{children}
	</GenericSqlModuleProvider>
}
