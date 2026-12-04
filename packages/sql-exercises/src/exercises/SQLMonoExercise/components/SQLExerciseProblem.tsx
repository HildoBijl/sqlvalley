import type { ComponentType } from 'react'
import { Typography } from '@mui/material'

import type { MonoExerciseProblemProps } from '@sqlvalley/input-exercise-components'

import { useExerciseCompletionSchema } from '../../../exerciseContext'

export function createSQLProblem(Problem: ComponentType<MonoExerciseProblemProps>) {
	return function SQLExerciseProblem(props: MonoExerciseProblemProps) {
		const tableNames = Object.keys(useExerciseCompletionSchema()).sort()
		return <>
			<Typography component="div" variant="body1"><Problem {...props} /></Typography>
			{tableNames.length > 0 ? <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
				Available tables: {tableNames.join(', ')}
			</Typography> : null}
		</>
	}
}
