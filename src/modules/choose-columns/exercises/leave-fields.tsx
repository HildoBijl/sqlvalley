import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const variants = [
	{
		problem: 'Retrieve the employee ID, start date, end date and status from every contract. Rename status to leave_category.',
		query: `SELECT e_id, start_date, end_date, status AS leave_category
FROM contracts`,
		evidence: 'Noah Chen (employee 72738553) had sick leave approved from January 22, 2024. Staff say it was handled differently. Could you pull a full overview of the recorded contract statuses?',
		payoff: 'The leave row records PTO, unlike the approval’s SICK_LEAVE. We have a specific discrepancy to follow up.',
	},
	{
		problem: 'Retrieve the employee ID, start date, end date and status from every contract. Rename status to leave_category.',
		query: `SELECT e_id, start_date, end_date, status AS leave_category
FROM contracts`,
		evidence: 'Priya Desai (employee 47132966) had PTO approved from December 11, 2023. Staff say it was handled differently. Could you pull a full overview of the recorded contract statuses?',
		payoff: 'The leave row records SICK_LEAVE, unlike the approval’s PTO. We have a specific discrepancy to follow up.',
	},
	{
		problem: 'Retrieve the employee ID, start date, end date and status from every contract. Rename status to leave_category.',
		query: `SELECT e_id, start_date, end_date, status AS leave_category
FROM contracts`,
		evidence: 'Aisha Patel (employee 69733054) had sick leave approved from April 22, 2024. Staff say it was handled differently. Could you pull a full overview of the recorded contract statuses?',
		payoff: 'The leave row records PTO, unlike the approval’s SICK_LEAVE. We have a specific discrepancy to follow up.',
	},
] as const

export default defineSQLMonoExercise({
	exerciseId: 'leave-fields',
	definition: {
		metadata: { version: 1 },
		generateParameters: () => ({ variant: Math.floor(Math.random() * variants.length) }),
		getSolution: ({ parameters }) => ({ query: variants[parameters.variant].query }),
		comparisonOptions: {requireEqualColumnNames:true},
	},
	component: {
		Problem: ({ parameters }) => <Par>{variants[parameters.variant].problem}</Par>,
		Prompt: ({ parameters }) => <>
			{/* Purpose: Prepare a leave handoff with clear field names. */}
			{/* Goal: Compare a stored status with an independently approved leave request. */}
			<SpeechBox person="paris"><Par>{variants[parameters.variant].evidence}</Par></SpeechBox>
		</>,
		Payoff: ({ parameters }) => <>
			{/* Purpose: Interpret the investigation’s result. */}
			{/* Goal: Compare a stored status with an independently approved leave request. */}
			<SpeechBox person="paris"><Par>{variants[parameters.variant].payoff}</Par></SpeechBox>
		</>,
		Solution: ({ parameters }) => <>
			<Par>AS changes the output heading; it does not change stored data.</Par>
			<SQLDisplay>{variants[parameters.variant].query}</SQLDisplay>
		</>,
	},
})
