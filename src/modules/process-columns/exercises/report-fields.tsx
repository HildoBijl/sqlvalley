import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const variants = [
	{
		problem: 'For every transaction retrieve the ID, price and the year and month as YYYY-MM, naming the processed column transaction_month.',
		query: `SELECT t_id, price, SUBSTR(date_time, 1, 7) AS transaction_month
FROM transactions`,
		evidence: 'I’m preparing a monthly sales report. Could you put the reporting month beside each recorded price so I can check the figures against the monthly statements?',
		payoff: 'The additional field makes the report readable. The recorded prices still need independent verification before we infer a trend.',
	},
	{
		problem: 'For every transaction retrieve the ID, price and the status in lowercase, naming the processed column status_label.',
		query: `SELECT t_id, price, LOWER(status) AS status_label
FROM transactions`,
		evidence: 'I’m sending a sales extract to the reporting team. Their template uses lowercase status labels, and I want it to match the rest of the report.',
		payoff: 'The additional field makes the report readable. The recorded prices still need independent verification before we infer a trend.',
	},
	{
		problem: 'For every transaction retrieve the ID, price and the transaction year as text, naming the processed column transaction_year.',
		query: `SELECT t_id, price, STRFTIME('%Y', date_time) AS transaction_year
FROM transactions`,
		evidence: 'I’m comparing sales extracts from different years. Could you put the reporting year beside each recorded price?',
		payoff: 'The additional field makes the report readable. The recorded prices still need independent verification before we infer a trend.',
	},
] as const

export default defineSQLMonoExercise({
	exerciseId: 'report-fields',
	definition: {
		metadata: { version: 2 },
		generateParameters: () => ({ variant: Math.floor(Math.random() * variants.length) }),
		getSolution: ({ parameters }) => ({ query: variants[parameters.variant].query }),
		comparisonOptions: {requireEqualColumnNames:true},
	},
	component: {
		Problem: ({ parameters }) => <Par>{variants[parameters.variant].problem}</Par>,
		Prompt: ({ parameters }) => <>
			{/* Purpose: Prepare a readable transaction report. */}
			{/* Goal: Show recorded prices beside processed date or status fields. */}
			<SpeechBox person="bob"><Par>{variants[parameters.variant].evidence}</Par></SpeechBox>
		</>,
		Payoff: ({ parameters }) => <>
			{/* Purpose: Interpret the investigation’s result. */}
			{/* Goal: Show recorded prices beside processed date or status fields. */}
			<SpeechBox person="bob"><Par>{variants[parameters.variant].payoff}</Par></SpeechBox>
		</>,
		Solution: ({ parameters }) => <>
			<Par>Process each row’s value in SELECT and label the derived column with AS.</Par>
			<SQLDisplay>{variants[parameters.variant].query}</SQLDisplay>
		</>,
	},
})
