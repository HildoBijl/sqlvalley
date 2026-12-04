import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const query = `SELECT quarter, COUNT(*) AS loss_making_categories
FROM quarterly_performance
WHERE fiscal_year = 2024
	AND revenue < operating_expenses
GROUP BY quarter
HAVING COUNT(*) >= 5`

export default defineSQLMonoExercise({
	exerciseId: 'shortfalls',
	definition: {
		metadata: { version: 2 },
		solution: query,
		comparisonOptions: { requireEqualColumnNames: true },
	},
	component: {
		Problem: () => <Par>For fiscal year 2024, show each quarter and the number of categories whose recorded revenue was below their operating expenses in that quarter. Name the count loss_making_categories and include only quarters with at least five such categories.</Par>,
		Prompt: () => <SpeechBox person="caesar"><Par>Count how many categories recorded a loss in each quarter of 2024. I want to know when losses were widespread.</Par></SpeechBox>,
		Payoff: () => <SpeechBox person="caesar"><Par>Q3 and Q4 meet the cutoff in the stored report. Let's compare those quarters with the retained close statements.</Par></SpeechBox>,
		Solution: () => <>
			<Par>WHERE keeps the 2024 rows for categories that recorded a loss. Each category has one record per quarter, so COUNT(*) counts those categories. HAVING keeps quarters with at least five.</Par>
			<SQLDisplay>{query}</SQLDisplay>
		</>,
	},
})
