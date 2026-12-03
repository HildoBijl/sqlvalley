import { useContext, useMemo } from 'react'

import { deepEqual, isPlainDataObject } from '@step-wise/js-utils'
import { useStableValue } from '@step-wise/react-utils'
import { isInputExercise } from '@step-wise/input-exercises'
import { useExerciseDefinition, useExerciseContext, useCurrentExerciseInstance } from '@sqlvalley/exercise-manager'

import type { InputFeedback } from './fieldTypes'
import { InputExerciseContext } from './context'

export function useFieldFeedback(name: string): InputFeedback | undefined {
	const exerciseContext = useExerciseContext()

	// Load in the current input for this field as well as its expected value.
	const context = useContext(InputExerciseContext)
	if (!context) throw new Error('useFieldFeedback must be used within an InputExerciseProvider.')
	const { input, solution, getFieldValidation, fields } = context
	const field = fields.get(name)
	const inputValue = useStableValue(field?.normalizeInput(input?.[name]), deepEqual)
	const expected = useStableValue(solution?.[name], deepEqual)

	// Find the latest saved submission matching the current field value.
	const { history } = useCurrentExerciseInstance()
	const matchingEvent = useMemo(() => {
		if (inputValue === undefined) return
		for (let index = history.length - 1; index >= 0; index--) {
			const event = history[index]
			const { action } = event
			if (action.type === 'input' && isPlainDataObject(action.input) && deepEqual(inputValue, action.input[name])) return event
		}
	}, [history, inputValue, name])
	const report = useStableValue(matchingEvent?.report?.[name], deepEqual)

	// Load in validation info for the field.
	const validation = getFieldValidation(name)
	const inputValid = validation.status === 'valid'

	// Load in type-related functions like the exercise's value operations and the field's getFeedback function.
	const definition = useExerciseDefinition()
	if (!isInputExercise(definition)) throw new Error('useFieldFeedback requires an input-exercise definition.')
	const { valueOperations } = definition
	const getFeedback = field?.getFeedback

	// When anything changes, recompute the feedback using the respective functions.
	const feedback = useMemo(() => {
		if (!inputValid || !getFeedback || !matchingEvent || inputValue === undefined) return
		const domainValue = valueOperations.interpretInput({ [name]: inputValue })[name]
		return getFeedback({ report, input: domainValue, expected, rawInput: inputValue, context: exerciseContext })
	}, [inputValid, getFeedback, matchingEvent, inputValue, report, expected, valueOperations, name, exerciseContext])

	// Return feedback. Prioritize validation feedback.
	if (!inputValid) return validation.feedback == null ? undefined : { type: 'warning', message: validation.feedback }
	return feedback
}
