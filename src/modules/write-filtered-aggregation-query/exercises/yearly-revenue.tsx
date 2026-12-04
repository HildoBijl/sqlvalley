import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const query = `SELECT fiscal_year, SUM(revenue) AS recorded_revenue
FROM quarterly_performance
WHERE category = 'PAINTING'
GROUP BY fiscal_year
HAVING SUM(revenue) > 500000`

export default defineSQLMonoExercise({
	exerciseId: 'yearly-revenue',
	definition: {
		solution: query,
		comparisonOptions: { requireEqualColumnNames: true },
	},
	component: {
		Problem: () => <Par>For the PAINTING category, show the fiscal year and total revenue as recorded_revenue. Add up all available quarters in each year and include only years whose total exceeds $500,000.</Par>,
		Prompt: () => <SpeechBox person="caesar"><Par>Show me the years in which Painting brought in more than $500,000, based on the quarterly records we have.</Par></SpeechBox>,
		Payoff: () => <SpeechBox person="caesar"><Par>Now we know which years crossed the threshold in the stored report. For a year with missing quarters, that total only covers the available records.</Par></SpeechBox>,
		Solution: () => <>
			<Par>WHERE selects Painting's records. GROUP BY combines the available quarterly revenue for each fiscal year, and HAVING applies the threshold to the yearly total.</Par>
			<SQLDisplay>{query}</SQLDisplay>
		</>,
	},
})
