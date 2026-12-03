import { Button } from '@mui/material'
import { CheckCircle } from '@mui/icons-material'

import { useInputExerciseContext } from '../hooks'

export interface SubmitAnswerButtonProps {
	disabled?: boolean
	answerCheck?: boolean
}

export function SubmitAnswerButton({ disabled = false, answerCheck = false }: SubmitAnswerButtonProps) {
	const { isSubmitButtonEnabled, submitInput } = useInputExerciseContext()
	return <Button variant={answerCheck ? 'outlined' : 'contained'} size="medium" startIcon={<CheckCircle />} disabled={disabled || !isSubmitButtonEnabled} onClick={submitInput}>
		{answerCheck ? 'Check answer' : 'Submit Answer'}
	</Button>
}
