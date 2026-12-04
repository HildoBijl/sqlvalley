import { type MonoExerciseMetadata, type MonoExerciseSpec, buildMonoExercise } from '@step-wise/input-exercises'
import type { ComparisonOptions } from '@sqlvalley/sql-grading'
import type { DatabaseHandle } from '@sqlvalley/sql'

import { sqlDatasetSizes } from '../../../datasetSizes'
import { type SqlModuleContext, ensureSqlModuleContext } from '../../../sqlModuleProvider'
import { sqlValueTypes } from '../../../sqlInput'
import { gradeSqlQuery } from './gradeSqlQuery'

export type SQLMonoExerciseDefinitionSpec<Parameters extends Record<string, unknown> = Record<string, never>> = {
	metadata?: MonoExerciseMetadata
	generateParameters?: MonoExerciseSpec<Parameters, { query: string }, unknown, SqlModuleContext>['generateParameters']
	comparisonOptions?: ComparisonOptions
} & (
	| { solution: string; getSolution?: never }
	| { solution?: never; getSolution: NonNullable<MonoExerciseSpec<Parameters, { query: string }, unknown, SqlModuleContext>['getSolution']> }
)

// Build the SQL logic on top of the upstream mono-exercise reducer.
export function buildSQLMonoExerciseDefinition<TParameters extends Record<string, unknown> = Record<string, never>>(spec: SQLMonoExerciseDefinitionSpec<TParameters>) {
	const { generateParameters, getSolution } = spec
	const definition = buildMonoExercise<TParameters, { query: string }, unknown, unknown>({
		metadata: spec.metadata ?? {},

		valueTypes: sqlValueTypes,

		generateParameters: generateParameters ? data => generateParameters({ ...data, context: ensureSqlModuleContext(data.context) }) : undefined,

		getSolution: getSolution ? data => getSolution({ ...data, context: ensureSqlModuleContext(data.context) }) : () => ({ query: spec.solution }),

		checkInput: ({ input, solution, context }) => checkSqlAnswer(input.query, solution?.query, context, spec.comparisonOptions),
	})

	// Rather than returning the definition, hack the processSoloAction function from @step-wise/input-exercises to allow for grading after the exercise is done.
	return {
		...definition,
		async processSoloAction(input: Parameters<typeof definition.processSoloAction>[0]) {
			if (!input.state.done) return definition.processSoloAction(input)
			if (input.action.type !== 'input') return { state: input.state }
			const gradingState = { ...input.state }
			delete gradingState.done
			const { report } = await definition.processSoloAction({ ...input, state: gradingState, updateSkills: undefined })
			return { state: input.state, report }
		},
	}
}

function checkSqlAnswer(input: unknown, expected: unknown, context: unknown, comparisonOptions?: ComparisonOptions) {
	let handle: DatabaseHandle | undefined
	try {
		// Check that all parameters and the database is present.
		if (typeof expected !== 'string' || !expected) throw new Error('Missing SQL exercise solution.')
		if (typeof input !== 'string') throw new Error('Invalid SQL query value.')
		const sqlContext = ensureSqlModuleContext(context)
		handle = sqlContext.getGradingDatabaseHandle(sqlDatasetSizes.full)
		const database = sqlContext.getGradingDatabase(sqlDatasetSizes.full)

		// Grade the query according to the given options.
		const result = gradeSqlQuery({ input, expected, database, comparisonOptions })
		return { correct: result.correct, report: { query: result } }
	} catch {
		return { correct: false, report: { query: { correct: false, result: { reason: 'grading-error' } } } }
	} finally {
		handle?.reset() // Restore the grading data after both successful and failed checks.
	}
}
