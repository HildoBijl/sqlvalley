import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const variants = [
	{
		problem: 'Retrieve the product ID and name for "PAINTING" assets with a known current estimate and at least one "COMPLETED" transaction. Every completed transaction must have a known price at or below 150% of the estimate.',
		query: `SELECT p.p_id, p.name
FROM products AS p
WHERE p.category = 'PAINTING'
	AND EXISTS (
	SELECT 1
	FROM transactions AS t
	WHERE t.prod_id = p.p_id
		AND t.status = 'COMPLETED'
)
	AND NOT EXISTS (
	SELECT 1
	FROM transactions AS t
	WHERE t.prod_id = p.p_id
		AND t.status = 'COMPLETED'
		AND (t.price IS NULL OR t.price > p.est_value * 1.5)
)
	AND p.est_value IS NOT NULL`,
		evidence: 'I need a list of assets where we can compare every completed sale with the current estimate. Leave the ownership records out of this report.',
		payoff: 'Every included asset has relevant completed activity and no disqualifying recorded sale. That is the relationship test I asked for, not a judgment about its owners.',
	},
	{
		problem: 'Retrieve the product ID and name for "CERAMIC" assets with a known current estimate and at least one "COMPLETED" transaction. Every completed transaction must have a known price at or below 150% of the estimate.',
		query: `SELECT p.p_id, p.name
FROM products AS p
WHERE p.category = 'CERAMIC'
	AND EXISTS (
	SELECT 1
	FROM transactions AS t
	WHERE t.prod_id = p.p_id
		AND t.status = 'COMPLETED'
)
	AND NOT EXISTS (
	SELECT 1
	FROM transactions AS t
	WHERE t.prod_id = p.p_id
		AND t.status = 'COMPLETED'
		AND (t.price IS NULL OR t.price > p.est_value * 1.5)
)
	AND p.est_value IS NOT NULL`,
		evidence: 'I need a list of assets where we can compare every completed sale with the current estimate. Leave the ownership records out of this report.',
		payoff: 'Every included asset has relevant completed activity and no disqualifying recorded sale. That is the relationship test I asked for, not a judgment about its owners.',
	},
	{
		problem: 'Retrieve the product ID and name for "HISTORIC_OBJECT" assets with a known current estimate and at least one "COMPLETED" transaction. Every completed transaction must have a known price at or below 150% of the estimate.',
		query: `SELECT p.p_id, p.name
FROM products AS p
WHERE p.category = 'HISTORIC_OBJECT'
	AND EXISTS (
	SELECT 1
	FROM transactions AS t
	WHERE t.prod_id = p.p_id
		AND t.status = 'COMPLETED'
)
	AND NOT EXISTS (
	SELECT 1
	FROM transactions AS t
	WHERE t.prod_id = p.p_id
		AND t.status = 'COMPLETED'
		AND (t.price IS NULL OR t.price > p.est_value * 1.5)
)
	AND p.est_value IS NOT NULL`,
		evidence: 'I need a list of assets where we can compare every completed sale with the current estimate. Leave the ownership records out of this report.',
		payoff: 'Every included asset has relevant completed activity and no disqualifying recorded sale. That is the relationship test I asked for, not a judgment about its owners.',
	},
] as const

export default defineSQLMonoExercise({
	exerciseId: 'universal-sales',
	definition: {
		metadata: { version: 1 },
		generateParameters: () => ({ variant: Math.floor(Math.random() * variants.length) }),
		getSolution: ({ parameters }) => ({ query: variants[parameters.variant].query }),
	},
	component: {
		Problem: ({ parameters }) => <Par>{variants[parameters.variant].problem}</Par>,
		Prompt: ({ parameters }) => <>
			{/* Purpose: Find assets meeting a condition across all relevant sales. */}
			{/* Goal: Require relevant activity and exclude every counterexample. */}
			<SpeechBox person="wheatley"><Par>{variants[parameters.variant].evidence}</Par></SpeechBox>
		</>,
		Payoff: ({ parameters }) => <>
			{/* Purpose: Interpret the investigation’s result. */}
			{/* Goal: Require relevant activity and exclude every counterexample. */}
			<SpeechBox person="wheatley"><Par>{variants[parameters.variant].payoff}</Par></SpeechBox>
		</>,
		Solution: ({ parameters }) => <>
			<Par>EXISTS rules out vacuous matches. NOT EXISTS excludes a counterexample; unknown values cannot establish the required condition.</Par>
			<SQLDisplay>{variants[parameters.variant].query}</SQLDisplay>
		</>,
	},
})
