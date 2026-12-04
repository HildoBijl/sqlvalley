import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const query = `SELECT category, SUM(revenue) AS recorded_revenue, SUM(operating_expenses) AS recorded_costs
FROM quarterly_performance
WHERE fiscal_year = 2024
GROUP BY category
HAVING SUM(revenue) < SUM(operating_expenses)`

export default defineSQLMonoExercise({
	exerciseId: 'category-results',
	definition: {
		metadata: { version: 2 },
		solution: query,
		comparisonOptions: { requireEqualColumnNames: true },
	},
	component: {
		Problem: () => <Par>For fiscal year 2024, show each category, its total revenue as recorded_revenue, and its total operating expenses as recorded_costs. Keep only categories whose total operating expenses exceeded their total revenue.</Par>,
		Prompt: () => <SpeechBox person="caesar"><Par>Start with fiscal year 2024. I want to see which categories cost more to operate than they brought in across all four quarters.</Par></SpeechBox>,
		Payoff: () => <SpeechBox person="caesar"><Par>These categories give us a shortlist for the audit. Compare their recorded totals with the retained close statements before drawing conclusions.</Par></SpeechBox>,
		Solution: () => <>
			<Par>WHERE selects the 2024 rows. GROUP BY combines the quarterly records for each category, and HAVING compares the annual totals.</Par>
			<SQLDisplay>{query}</SQLDisplay>
		</>,
	},
})
