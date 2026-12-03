import { Alert, Box } from '@mui/material'

import { getCurrentState, isStateDone } from '@step-wise/exercise-definition'
import { useExerciseSessionContext } from '@sqlvalley/exercise-manager'

import { ExerciseAdminTools, NextExerciseButton, GiveUpButton, SubmitAnswerButton } from '../../inputExercise'

export function ExerciseControls({ showAnswerCheck }: { showAnswerCheck?: boolean }) {
	const { currentExercise: { instance }, admin } = useExerciseSessionContext()
	const state = getCurrentState(instance)
	const complete = isStateDone(state)
	const solved = state.solved === true

	return <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 1.5, mb: 2 }}>
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', flex: 1 }}>
			{admin.showControls ? <ExerciseAdminTools /> : complete ? <Alert role="status" severity={solved ? 'success' : 'warning'} sx={{ flex: 1, py: 0 }}>
				{solved ? 'Exercise completed' : 'Solution revealed below'}
			</Alert> : null}
		</Box>
		<Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
			{complete ? <>
				{showAnswerCheck ? <SubmitAnswerButton answerCheck /> : null}
				<NextExerciseButton />
			</> : <>
				<GiveUpButton />
				<SubmitAnswerButton />
			</>}
		</Box>
	</Box>
}
